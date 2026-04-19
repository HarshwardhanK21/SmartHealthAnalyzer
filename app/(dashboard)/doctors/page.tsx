"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { 
  MapPin, 
  Phone, 
  Star, 
  Navigation,
  Clock,
  Building2
} from "lucide-react"

interface Doctor {
  id: string
  hospitalName: string
  doctorName: string
  specialty: string
  distance: string
  rating: number
  address: string
  phone: string
  availableToday: boolean
  lat: number
  lng: number
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)

  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          })
        },
        () => {
          setLocationError("Unable to get your location. Showing default results.")
          // Use default location
          setUserLocation({ lat: 40.7128, lng: -74.0060 })
        }
      )
    } else {
      setLocationError("Geolocation is not supported. Showing default results.")
      setUserLocation({ lat: 40.7128, lng: -74.0060 })
    }
  }, [])

  useEffect(() => {
    if (userLocation) {
      fetchDoctors()
    }
  }, [userLocation])

  const fetchDoctors = async () => {
    if (!userLocation) return

    setIsLoading(true)
    try {
      const response = await fetch(
        `/api/nearby-doctors?lat=${userLocation.lat}&lng=${userLocation.lng}`
      )
      if (response.ok) {
        const data = await response.json()
        setDoctors(data.doctors)
      }
    } catch (error) {
      console.error("Failed to fetch doctors:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const openInMaps = (doctor: Doctor) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${doctor.hospitalName} ${doctor.address}`
    )}`
    window.open(url, "_blank")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <MapPin className="h-8 w-8 text-primary" />
          Nearby Doctors
        </h1>
        <p className="text-muted-foreground mt-1">
          Find healthcare providers near your location
        </p>
      </div>

      {locationError && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <p className="text-sm text-amber-700">{locationError}</p>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-4">
            <Spinner className="h-8 w-8 mx-auto" />
            <p className="text-muted-foreground">Finding doctors near you...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {doctors.map((doctor) => (
            <Card key={doctor.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-primary" />
                      {doctor.hospitalName}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {doctor.doctorName}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-sm font-medium">{doctor.rating}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">{doctor.specialty}</Badge>
                  {doctor.availableToday ? (
                    <Badge className="bg-green-100 text-green-700 border-green-200">
                      <Clock className="h-3 w-3 mr-1" />
                      Available Today
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      Appointment Required
                    </Badge>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 shrink-0" />
                    <span>{doctor.address}</span>
                    <span className="text-primary font-medium">({doctor.distance})</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4 shrink-0" />
                    <span>{doctor.phone}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => window.open(`tel:${doctor.phone}`)}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Call
                  </Button>
                  <Button 
                    className="flex-1"
                    onClick={() => openInMaps(doctor)}
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    Directions
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Disclaimer */}
      <Card className="border-muted">
        <CardContent className="pt-6">
          <p className="text-xs text-muted-foreground">
            Doctor listings are provided for informational purposes only. Always verify availability and credentials directly with the healthcare provider. This service is ready for AWS Location Service integration for real-time, accurate results.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
