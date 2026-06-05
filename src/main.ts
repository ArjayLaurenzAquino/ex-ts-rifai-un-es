type Destination = {
  activities: string[],
  best_time_to_visit: string,
  continent: string,
  country: string,
  currency: string,
  description: string,
  id: number,
  image: string,
  language: string,
  local_dishes: string[],
  name: string,
  population: string,
  top_attractions: string[]
}
type Weather = {
  humidity: number,
  id: number,
  name: string,
  pressure: number,
  temperature: number,
  visibility: number,
  weather_description: string,
  wind_speed: number
}

type Airport = {
  iata_code: string,
  icao_code: string,
  id: number,
  location: {
    city: string,
    country: string,
    latitude: number,
    longitude: number
  },
  name: string,
  terminals: number,
  timezone: number
}


function isDestination(destinationDati: unknown): destinationDati is Destination[] {
  return (
    destinationDati instanceof Array && destinationDati !== null &&
    destinationDati.some(d => {
      return (
        typeof d === 'object' && d !== null &&
        'activities' in d &&
        d.activities instanceof Array &&
        'best_time_to_visit' in d && typeof d.best_time_to_visit === 'string' &&
        'continent' in d && typeof d.continent === 'string' &&
        'country' in d && typeof d.country === 'string' &&
        'currency' in d && typeof d.currency === 'string' &&
        'description' in d && typeof d.description === 'string' &&
        'id' in d && typeof d.id === 'number' &&
        'image' in d && typeof d.image === 'string' &&
        'language' in d && typeof d.language === 'string' &&
        'local_dishes' in d &&
        d.local_dishes instanceof Array &&
        'name' in d && typeof d.name === 'string' &&
        'population' in d && typeof d.population === 'string' &&
        'top_attractions' in d &&
        d.top_attractions instanceof Array
      )
    })

  )
}

function isWeather(weatherDati: unknown): weatherDati is Weather[] {
  return (
    weatherDati instanceof Array && weatherDati !== null &&
    weatherDati.some(w => {
      return (
        typeof w === 'object' && w !== null &&
        'humidity' in w && typeof w.humidity === 'number' &&
        'id' in w && typeof w.id === 'number' &&
        'name' in w && typeof w.name === 'string' &&
        'pressure' in w && typeof w.pressure === 'number' &&
        'temperature' in w && typeof w.temperature === 'number' &&
        'visibility' in w && typeof w.visibility === 'number' &&
        'weather_description' in w && typeof w.weather_description === 'string' &&
        'wind_speed' in w && typeof w.wind_speed === 'number'
      )
    })

  )
}



function isAirport(airportDati: unknown): airportDati is Airport[] {
  return (
    airportDati instanceof Array && airportDati !== null &&
    airportDati.some(a => {
      return (
        typeof a === 'object' && a !== null &&
        'iata_code' in a && typeof a.iata_code === 'string' &&
        'icao_code' in a && typeof a.icao_code === 'string' &&
        'id' in a && typeof a.id === 'number' &&
        'location' in a &&
        typeof a.location === 'object' &&
        'city' in a.location && typeof a.location.city === 'string' &&
        'country' in a.location && typeof a.location.country === 'string' &&
        'latitude' in a.location && typeof a.location.latitude === 'number' &&
        'longitude' in a.location && typeof a.location.longitude === 'number' &&
        'name' in a && typeof a.name === 'string' &&
        'terminals' in a && typeof a.terminals === 'number' &&
        'timezone' in a && typeof a.timezone === 'string'
      )
    })
  )
}

type Info = {
  city: string,
  country: string,
  temperature: number,
  weather: string,
  airports: string
}

async function getDashboardData(query: string): Promise<Info | null> {
  try {
    const promiseDestination = await fetch(`http://localhost:3333/destinations?search=${query}`)
    if (!promiseDestination.ok) {
      throw new Error(`${promiseDestination.status}, ${promiseDestination.statusText}`)
    }
    const destinationDati: unknown = await promiseDestination.json()
    if (!isDestination(destinationDati)) {
      throw new Error('Formato Destinazioni non valido')
    }

    const promiseWeather = await fetch(`http://localhost:3333/weathers?search=${query}`)
    if (!promiseWeather.ok) {
      throw new Error(`${promiseWeather.status}, ${promiseWeather.statusText}`)
    }
    const weatherDati: unknown = await promiseWeather.json()
    if (!isWeather(weatherDati)) {
      throw new Error('Formato tempo non valido')
    }


    const promiseAirport = await fetch(`http://localhost:3333/airports?search=${query}`)
    if (!promiseAirport.ok) {
      throw new Error(`${promiseAirport.status}, ${promiseAirport.statusText}`)
    }
    const airportDati: unknown = await promiseAirport.json()
    if (!isAirport(airportDati)) {
      throw new Error('Formato aereoprto non valido')
    }


    const results = await Promise.all([destinationDati, weatherDati, airportDati])



    const destination: Destination[] = results[0]
    const weather: Weather[] = results[1]
    const airport: Airport[] = results[2]

    return {
      city: destination[0].name,
      country: destination[0].country,
      temperature: weather[0].temperature,
      weather: weather[0].weather_description,
      airports: airport[0].name
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message)
    } else {
      console.error('Errore sconosciuto')
    }
  }
  return null
}

console.log(getDashboardData('London'))

getDashboardData('london')
  .then(data => {
    console.log('Dasboard data:', data);
    if (data !== null)
      console.log(
        `${data.city} is in ${data.country}.\n` +
        `Today there are ${data.temperature} degrees and the weather is ${data.weather}.\n` +
        `The main airport is ${data.airports}.\n`
      );
  })
  .catch(error => console.error(error));