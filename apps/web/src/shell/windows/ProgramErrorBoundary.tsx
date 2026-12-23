import { Button, Icon } from '@portfolio/ui';
import { Component, type ReactNode } from 'react';
import styles from './ProgramErrorBoundary.module.css';

interface Props {
  title: string;
  body: string;
  closeLabel: string;
  restartLabel: string;
  onClose: () => void;
  children: ReactNode;
}

interface State {
  failed: boolean;
  attempt: number;
}

/** Contains a crashing program inside its window; the rest of the OS keeps running. */
export class ProgramErrorBoundary extends Component<Props, State> {
  override state: State = { failed: false, attempt: 0 };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  override componentDidCatch(error: unknown): void {
    console.error(error);
  }

  private readonly restart = () => {
    this.setState((s) => ({ failed: false, attempt: s.attempt + 1 }));
  };

  override render() {
    if (!this.state.failed)
      return (
        <div key={this.state.attempt} className={styles.host}>
          {this.props.children}
        </div>
      );
    return (
      <div role="alertdialog" aria-label={this.props.title} className={styles.crash}>
        <Icon name="dialog-warning-symbolic" size={48} />
        <h2>{this.props.title}</h2>
        <p>{this.props.body}</p>
        <div className={styles.actions}>
          <Button onClick={this.props.onClose}>{this.props.closeLabel}</Button>
          <Button variant="suggested" onClick={this.restart}>
            {this.props.restartLabel}
          </Button>
        </div>
      </div>
    );
  }
}
