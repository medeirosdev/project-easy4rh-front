import React from 'react'

/** Evita que um erro numa página derrube o site inteiro. */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <h2 className="font-display text-2xl font-bold text-navy">Algo deu errado nesta página</h2>
        <p className="mt-3 text-muted">{this.state.error.message}</p>
        <button
          type="button"
          onClick={() => this.setState({ error: null })}
          className="mt-6 rounded-full bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
        >
          Tentar novamente
        </button>
      </div>
    )
  }
}
