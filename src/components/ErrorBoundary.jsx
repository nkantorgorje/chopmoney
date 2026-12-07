import { Component } from 'react'
import Icon from './Icon'
import './ErrorBoundary.css'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, resetKey: props.resetKey }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  static getDerivedStateFromProps(props, state) {
    if (props.resetKey !== state.resetKey) {
      return { hasError: false, resetKey: props.resetKey }
    }
    return null
  }

  render() {
    if (this.state.hasError) {
      const { full = false } = this.props

      return (
        <div className={`error-state${full ? ' error-state--full' : ''}`} role="alert">
          <span className="error-state__icon" aria-hidden="true">
            <Icon name="alert" size={28} />
          </span>
          <h1>Something went wrong</h1>
          <p>
            This page could not load, but the rest of ChopMoney is still working. Reload
            the page or head back home.
          </p>
          <div className="error-state__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => window.location.reload()}
            >
              <Icon name="refresh" size={20} />
              Reload
            </button>
            <a className="btn btn--secondary" href="/">
              Back to home
            </a>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
