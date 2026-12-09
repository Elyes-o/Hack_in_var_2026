import { Component } from 'react'

// Si une réponse ne peut pas s'afficher, on montre un message simple à sa place
// au lieu de faire planter toute la page.
export default class ErrorBoundary extends Component {
  state = { erreur: false }

  static getDerivedStateFromError() {
    return { erreur: true }
  }

  componentDidCatch(error) {
    console.warn('[Cap Aidant] Réponse impossible à afficher.', error)
  }

  render() {
    if (this.state.erreur) {
      return (
        <p className="text-lg">
          Désolé, je n’arrive pas à afficher cette réponse. Vous pouvez reformuler votre question, ou contacter
          directement la Maison départementale des aidants.
        </p>
      )
    }
    return this.props.children
  }
}
