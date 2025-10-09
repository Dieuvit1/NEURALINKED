import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  return (
    <div className="home">
      {/* Barre de navigation */}
      <nav className="navbar">
        <div className="navbar__logo">NEURALINKED</div>
        <div className="navbar__links">
          <Link to="/connexion" className="nav__link">Se connecter</Link>
          <Link to="/inscription" className="nav__link">Créer un compte</Link>
        </div>
      </nav>

      {/* Calques de fond */}
      <div className="bg" aria-hidden="true"></div>
      <div className="bg bg--overlay" aria-hidden="true"></div>
      <div className="bg bg--noise" aria-hidden="true"></div>

      {/* Hero */}
      <main className="home__hero" role="main" aria-labelledby="title">
        <h1 id="title" className="home__title">
          <span className="brand">NEURALINKED</span>
          <span className="sep"> – </span>
          <span className="subtitle">Voyage dans la mémoire</span>
        </h1>

        <p className="home__tagline">
          Ose plonger dans la tête des autres, rassemble les émotions. Échappe-toi avant l’effacement.
        </p>

        <ul className="pills" aria-label="Infos rapides">
          <li>⏱ 15–20 min</li>
          <li>👥 2–5 joueurs</li>
          <li>🧠 Mission : “Souvenir Origine”</li>
        </ul>

        <div className="home__cta">
          <Link className="btn" to="/connexion">Se connecter</Link>
          <Link className="btn btn--ghost" to="/inscription">Créer un compte</Link>
        </div>
      </main>
    </div>
  );
}
