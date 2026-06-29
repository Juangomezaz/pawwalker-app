

import { supabase } from './supabase';
import type { Owner, Walker, Booking, Pet } from './types';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, parseISO, addHours, differenceInHours, isPast, subDays, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

// --- API FUNCTIONS ---

// Walkers
export const getWalkers = async (): Promise<Walker[]> => {
  const { data: walkersData, error } = await supabase.from('paseador').select('*').eq('activo', true);
  if (error) {
    console.error('Error fetching walkers:', error);
    return [];
  }

  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  
  const walkerIds = walkersData.map(w => w.idpaseador);

  const { data: bookingsData, error: bookingsError } = await supabase
    .from('paseo')
    .select('idpaseador, fechahorainicio')
    .in('idpaseador', walkerIds)
    .in('estado', ['Programado', 'Pendiente']) 
    .gte('fechahorainicio', weekStart.toISOString());
  
  const { data: ratingsData, error: ratingsError } = await supabase
    .from('paseo')
    .select('idpaseador, calificacion')
    .in('idpaseador', walkerIds)
    .not('calificacion', 'is', null);

  if (bookingsError) console.error('Error fetching bookings for availability:', bookingsError);
  if (ratingsError) console.error('Error fetching ratings:', ratingsError);

  const walkersWithDetails = walkersData.map(walker => {
    const walkerBookings = bookingsData?.filter(b => b.idpaseador === walker.idpaseador) || [];
    const workHoursPerDay = 12; // 06:00 to 18:00 has 12 slots
    
    const bookingsPerDay: { [key: string]: number } = {
        monday: 0, tuesday: 0, wednesday: 0, thursday: 0, friday: 0,
    };

    walkerBookings.forEach(booking => {
        if (booking.fechahorainicio) {
            const bookingDate = parseISO(booking.fechahorainicio);
            const dayOfWeek = format(bookingDate, 'EEEE').toLowerCase();
            if (dayOfWeek in bookingsPerDay) {
                // @ts-ignore
                bookingsPerDay[dayOfWeek]++;
            }
        }
    });
    
    const occupiedPercentage = {
        monday: Math.round((bookingsPerDay.monday / workHoursPerDay) * 100),
        tuesday: Math.round((bookingsPerDay.tuesday / workHoursPerDay) * 100),
        wednesday: Math.round((bookingsPerDay.wednesday / workHoursPerDay) * 100),
        thursday: Math.round((bookingsPerDay.thursday / workHoursPerDay) * 100),
        friday: Math.round((bookingsPerDay.friday / workHoursPerDay) * 100),
    };


    const walkerRatings = ratingsData?.filter(r => r.idpaseador === walker.idpaseador && r.calificacion) || [];
    let avgRating = null;
    if (walkerRatings.length > 0) {
        const sum = walkerRatings.reduce((acc, curr) => acc + curr.calificacion!, 0);
        avgRating = parseFloat((sum / walkerRatings.length).toFixed(1));
    }

    return {
      ...walker,
      rating: avgRating,
      imageUrl: `https://i.imgur.com/AsVNl6f.png`,
      bio: walker.bio || `Paseador de confianza en ${walker.zona}`,
      tarifa: walker.tarifa,
      availability: occupiedPercentage
    };
  });

  return walkersWithDetails as Walker[];
};

export const getWalkerById = async (id: string): Promise<Walker | null> => {
  const { data, error } = await supabase.from('paseador').select('*').eq('idpaseador', id).single();
  if (error || !data) {
    if (error && error.code !== 'PGRST116') { 
      console.error('Error fetching walker by id:', error);
    }
    return null;
  }
  
  const { data: ratingsData, error: ratingsError } = await supabase
    .from('paseo')
    .select('calificacion')
    .eq('idpaseador', id)
    .not('calificacion', 'is', null);

  if (ratingsError) console.error('Error fetching ratings:', ratingsError);
  
  let avgRating = null;
    if (ratingsData && ratingsData.length > 0) {
        const sum = ratingsData.reduce((acc, curr) => acc + curr.calificacion!, 0);
        avgRating = parseFloat((sum / ratingsData.length).toFixed(1));
    }

  return { ...data, rating: avgRating, imageUrl: `https://i.imgur.com/AsVNl6f.png`, bio: data.bio || `Paseador de confianza en ${data.zona}` } as Walker;
};

export const getWalkerProfile = async (userId: string): Promise<Walker | null> => {
    if (!userId) return null;

    const { data, error } = await supabase.from('paseador').select('*').eq('user_id', userId).single();
    if (error) {
        if (error.code !== 'PGRST116') {
            console.error("Error fetching walker profile:", error);
        }
        return null;
    }
    return data as Walker;
}

export const updateWalkerProfile = async (userId: string, profileData: Partial<Walker>): Promise<Walker> => {
    if (!userId) throw new Error("User not authenticated");

    const { data, error } = await supabase
        .from('paseador')
        .update(profileData)
        .eq('user_id', userId)
        .select()
        .single();
    
    if (error) {
      console.error('Error updating walker profile:', error);
      throw new Error(`Error updating walker profile: ${error.message}`);
    }
    return data as Walker;
}


// Owners
export const getOwnerById = async (id: string): Promise<Owner | null> => {
    const { data: ownerData, error } = await supabase.from('dueno').select('*').eq('iddueno', id).single();
    if (error || !ownerData) {
        if (error && error.code !== 'PGRST116') {
             console.error("Error fetching owner by id:", error);
        }
        return null;
    }

    const { data: petsData, error: petsError } = await supabase.from('mascota').select('*').eq('iddueno', id);
    if (petsError) {
        console.error("Error fetching pets for owner:", petsError);
    }
    
    return { ...ownerData, pets: petsData || [] } as Owner;
}

export const getOwnerProfile = async (userId?: string): Promise<Owner | null> => {
  let finalUserId = userId;
  if (!finalUserId) {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session?.user) {
      console.error("Session error:", sessionError?.message);
      return null;
    }
    finalUserId = session.user.id;
  }
  
  const { data: ownerData, error: ownerError } = await supabase.from('dueno').select('*').eq('user_id', finalUserId).single();
  
  if (ownerError || !ownerData) {
    if (ownerError && ownerError.code !== 'PGRST116') {
        console.error('Could not find owner profile for user:', finalUserId, ownerError?.message);
    }
    return null;
  }

  const { data: petsData, error: petsError } = await supabase.from('mascota').select('*').eq('iddueno', ownerData.iddueno);

  if (petsError) {
     console.error('Error fetching pets for owner:', petsError);
  }

  return { ...ownerData, pets: petsData || [] } as Owner;
};


export const updateOwnerProfile = async (userId: string, profileData: Partial<Owner>): Promise<Owner> => {
    if (!userId) throw new Error("User not authenticated");

    const { pets, ...ownerDetails } = profileData;

    const { data: updatedOwner, error: ownerError } = await supabase
        .from('dueno')
        .update(ownerDetails)
        .eq('user_id', userId)
        .select()
        .single();

    if (ownerError) {
        throw new Error(`Error updating owner profile: ${ownerError.message}`);
    }

    if (!updatedOwner) throw new Error("Could not find owner to update.");
    
    const finalProfile = await getOwnerProfile(userId);
    if (!finalProfile) throw new Error("Failed to retrieve updated profile");

    return finalProfile;
}

export const addPet = async (petData: Omit<Pet, 'idmascota'>): Promise<Pet> => {
    if (!petData.iddueno) throw new Error("Owner ID is required to add a pet.");
    
    const { data, error } = await supabase
        .from('mascota')
        .insert(petData)
        .select()
        .single();
    
    if (error) {
        console.error("Error adding pet:", error);
        throw new Error(`Failed to add pet: ${error.message}`);
    }
    return data as Pet;
}

export const deletePet = async (petId: string): Promise<void> => {
    const { error } = await supabase.from('mascota').delete().eq('idmascota', petId);
    if (error) {
        console.error("Error deleting pet:", error);
        throw new Error(`Failed to delete pet: ${error.message}`);
    }
}


// Bookings (Paseos)
export const getOwnerBookings = async (): Promise<Booking[]> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) {
    return [];
  }

  const { data: ownerData, error: ownerError } = await supabase
    .from('dueno')
    .select('iddueno')
    .eq('user_id', session.user.id)
    .single();

  if (ownerError || !ownerData) {
    return [];
  }

  const ownerId = ownerData.iddueno;

  const { data: bookingsData, error: bookingsError } = await supabase
    .from('paseo')
    .select('*')
    .eq('iddueno', ownerId);

  if (bookingsError) {
    return [];
  }
  
  const { data: petsData, error: petsError } = await supabase
    .from('mascota')
    .select('idmascota, nombremascota')
    .eq('iddueno', ownerId);

  const petNameMap = new Map(petsData?.map(pet => [pet.idmascota, pet.nombremascota]) || []);

  const finalBookings: Booking[] = bookingsData.map(booking => ({
    ...booking,
    petName: petNameMap.get(booking.idmascota) || 'Mascota',
  }));

  return finalBookings;
};

export const getWalkerBookings = async (idpaseador: string): Promise<Booking[]> => {
    let walkerId = idpaseador;
    if (idpaseador.includes('-') && idpaseador.length > 20) { // Basic check for UUID
        const walkerProfile = await getWalkerProfile(idpaseador);
        if (!walkerProfile) return [];
        walkerId = walkerProfile.idpaseador;
    }
    
    const { data, error } = await supabase
        .from('paseo')
        .select('*')
        .eq('idpaseador', walkerId)
        .gte('fechahorainicio', startOfDay(subDays(new Date(), 30)).toISOString()); 

    if (error) {
        console.error('Error fetching walker bookings:', error);
        return [];
    }
    
    const petIds = [...new Set(data.map(b => b.idmascota).filter(Boolean))];
    let petNameMap = new Map();

    if (petIds.length > 0) {
        const { data: petsData, error: petsError } = await supabase
        .from('mascota')
        .select('idmascota, nombremascota')
        .in('idmascota', petIds);
        if (petsData) {
        petNameMap = new Map(petsData.map(p => [p.idmascota, p.nombremascota]));
        }
    }

    return data.map(b => ({...b, petName: petNameMap.get(b.idmascota)})) as Booking[];
};


export const addBooking = async (newBookingData: any): Promise<Booking> => {
    const startTime = parseISO(newBookingData.fechahorainicio);
    
    const finalBookingData = {
        ...newBookingData,
        fechahorainicio: format(startTime, "yyyy-MM-dd'T'HH:mm:ss"),
        fechahorafin: format(addHours(startTime, 1), "yyyy-MM-dd'T'HH:mm:ss"),
        estado: 'Pendiente' as const,
    };
    
    const { data, error } = await supabase
        .from('paseo')
        .insert(finalBookingData)
        .select()
        .single();
    
    if (error) {
        console.error("Error adding booking:", error);
        if (error.message.includes('no_overlapping_walks')) {
            throw new Error('Este horario ya fue reservado. Por favor, selecciona otro.');
        }
        throw new Error(`Failed to add booking: ${error.message}`);
    }

    return data as Booking;
}

export const updateBookingStatus = async (bookingId: string, newStatus: 'Programado' | 'Cancelado'): Promise<Booking> => {
    const { data: updatedBooking, error: updateError } = await supabase
        .from('paseo')
        .update({ estado: newStatus })
        .eq('idpaseo', bookingId)
        .select(`*, mascota(*, dueno(*)), paseador(*)`)
        .single();

    if (updateError) {
        console.error(`Error updating booking status to ${newStatus}:`, updateError);
        throw new Error(`No se pudo actualizar la reserva: ${updateError.message}`);
    }

    if (newStatus === 'Programado' && updatedBooking) {
        const owner = updatedBooking.mascota?.dueno;
        const walker = updatedBooking.paseador;
        const pet = updatedBooking.mascota;

        if (owner && walker && pet && owner.email && walker.email) {
            const walkDate = format(parseISO(updatedBooking.fechahorainicio), "EEEE, d 'de' LLLL 'a las' HH:mm", { locale: es });
            
            // Fire and forget email sending
            fetch('/api/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ownerName: owner.nombre,
                    ownerEmail: owner.email,
                    walkerName: walker.nombre,
                    walkerEmail: walker.email,
                    petName: pet.nombremascota,
                    walkDate: walkDate,
                })
            }).then(async response => {
                if (!response.ok) {
                    const errorData = await response.json();
                    console.error("Failed to send emails, but booking is confirmed:", errorData.error);
                }
            }).catch(emailError => {
                console.error("Error sending confirmation emails, but booking is confirmed:", emailError);
            });

        } else {
             console.error("Missing data for sending email, but booking is confirmed", { owner, walker, pet });
        }
    }

    return updatedBooking as Booking;
};


export const updateBookingRating = async (bookingId: string, rating: number, comment?: string): Promise<Booking> => {
    const updateData: { calificacion: number; comentario_dueno?: string; fecha_calificacion: string; } = {
        calificacion: rating,
        fecha_calificacion: new Date().toISOString(),
    };
    if (comment) {
        updateData.comentario_dueno = comment;
    }

    const { data, error } = await supabase
        .from('paseo')
        .update(updateData)
        .eq('idpaseo', bookingId)
        .select()
        .single();
    
    if (error) {
        console.error("Error updating booking rating:", error);
        throw new Error(`Failed to update rating: ${error.message}`);
    }

    return data as Booking;
}

export const deleteBookingRating = async (bookingId: string): Promise<Booking> => {
    const { data, error } = await supabase
        .from('paseo')
        .update({ calificacion: null, comentario_dueno: null, fecha_calificacion: null })
        .eq('idpaseo', bookingId)
        .select()
        .single();
    
    if (error) {
        console.error("Error deleting booking rating:", error);
        throw new Error(`Failed to delete rating: ${error.message}`);
    }

    return data as Booking;
}


export const cancelBooking = async (bookingId: string): Promise<Booking> => {
    const { data: booking, error: fetchError } = await supabase
        .from('paseo')
        .select('fechahorainicio, estado')
        .eq('idpaseo', bookingId)
        .single();

    if (fetchError || !booking || !booking.fechahorainicio) {
        console.error("Error fetching booking for cancellation:", fetchError);
        throw new Error("No se pudo encontrar la reserva a cancelar.");
    }
    
    if (booking.estado === 'Programado') {
      const now = new Date();
      const bookingTime = parseISO(booking.fechahorainicio);
      if (differenceInHours(bookingTime, now) < 1) {
          throw new Error("No puedes cancelar una reserva cuando falta menos de 1 hora para que comience.");
      }
    }

    const { data: updatedBooking, error: updateError } = await supabase
        .from('paseo')
        .update({ estado: 'Cancelado' })
        .eq('idpaseo', bookingId)
        .select()
        .single();

    if (updateError) {
        console.error("Error canceling booking:", updateError);
        throw new Error(`No se pudo cancelar la reserva: ${updateError.message}`);
    }

    return updatedBooking as Booking;
}


export const finishBooking = async (bookingId: string): Promise<Booking> => {
    const { data, error } = await supabase
        .from('paseo')
        .update({ estado: 'Finalizado' })
        .eq('idpaseo', bookingId)
        .select()
        .single();
    
    if (error) {
        console.error("Error finishing booking:", error);
        throw new Error(`Failed to finish booking: ${error.message}`);
    }

    return data as Booking;
}

export const getWalkerReviews = async (walkerId: string): Promise<any[]> => {
    if (!walkerId) return [];

    const { data: reviewsData, error } = await supabase
        .from('paseo')
        .select(`
            idpaseo,
            calificacion,
            comentario_dueno,
            fecha_calificacion,
            dueno ( iddueno, nombre ),
            mascota ( idmascota, nombremascota )
        `)
        .eq('idpaseador', walkerId)
        .not('calificacion', 'is', null)
        .order('fecha_calificacion', { ascending: false });

    if (error) {
        console.error("Error fetching walker reviews:", error);
        return [];
    }

    const flattenedReviews = reviewsData.map(r => ({
        ...r,
        dueno_nombre: r.dueno?.nombre || 'Anónimo',
        mascota_nombre: r.mascota?.nombremascota || 'una mascota',
    }));

    return flattenedReviews;
};
