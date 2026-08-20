import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_URL = 'https://pokeapi.co/api/v2/pokemon?limit=100&offset=0'

function getPokemonId(url) {
  return url.split('/').filter(Boolean).at(-1)
}

function App() {
  const [pokemons, setPokemons] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) throw new Error('La requête a échoué')
        return response.json()
      })
      .then((data) => {
        setPokemons(data.results)
        setStatus('success')
      })
      .catch(() => setStatus('error'))
  }, [])

  const retryLoading = () => {
    setStatus('loading')
    fetch(API_URL)
      .then((response) => {
        if (!response.ok) throw new Error('La requête a échoué')
        return response.json()
      })
      .then((data) => {
        setPokemons(data.results)
        setStatus('success')
      })
      .catch(() => setStatus('error'))
  }

  const filteredPokemons = useMemo(() => {
    const query = search.trim().toLowerCase()
    return query ? pokemons.filter((pokemon) => pokemon.name.includes(query)) : pokemons
  }, [pokemons, search])

  return (
    <main className="pokedex">
      <header className="hero">
        <span className="eyebrow">PokéAPI · 100 premiers Pokémon</span>
        <h1>Mon Pokédex</h1>
        <p>Explorez simplement la première génération de Pokémon.</p>
      </header>

      <section className="content" aria-labelledby="pokemon-list-title">
        <div className="toolbar">
          <div>
            <h2 id="pokemon-list-title">Les Pokémon</h2>
            <p className="result-count">
              {status === 'success' ? `${filteredPokemons.length} résultat${filteredPokemons.length > 1 ? 's' : ''}` : 'Chargement de la liste…'}
            </p>
          </div>
          <label className="search-field">
            <span>Rechercher un Pokémon</span>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Ex. Pikachu" />
          </label>
        </div>

        {status === 'loading' && <p className="message">Chargement des Pokémon…</p>}
        {status === 'error' && (
          <div className="message error-message">
            <p>Impossible de charger les données. Vérifiez votre connexion.</p>
            <button type="button" onClick={retryLoading}>Réessayer</button>
          </div>
        )}
        {status === 'success' && (filteredPokemons.length === 0 ? (
          <p className="message">Aucun Pokémon ne correspond à votre recherche.</p>
        ) : (
          <div className="pokemon-grid">
            {filteredPokemons.map((pokemon) => {
              const id = getPokemonId(pokemon.url)
              const imageUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
              return (
                <article className="pokemon-card" key={pokemon.name}>
                  <span className="pokemon-number">#{String(id).padStart(3, '0')}</span>
                  <img src={imageUrl} alt={pokemon.name} loading="lazy" />
                  <h3>{pokemon.name}</h3>
                </article>
              )
            })}
          </div>
        ))}
      </section>
    </main>
  )
}

export default App
