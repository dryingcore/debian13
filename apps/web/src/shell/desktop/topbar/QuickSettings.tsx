import type { IconName } from '@portfolio/ui';
import { cx, Icon, IconButton, Slider } from '@portfolio/ui';
import { useKernel, useSettings, useTranslator } from '../../../platform/hooks.ts';
import { useEffectiveTheme } from '../../../platform/theme-applier.ts';
import styles from './QuickSettings.module.css';

function Pill({
  icon,
  label,
  subtitle,
  active,
  onClick,
}: {
  icon: IconName;
  label: string;
  subtitle?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={cx(styles.pill, active && styles.active)}
      aria-pressed={active}
      onClick={onClick}
    >
      <Icon name={icon} />
      <span className={styles.pillText}>
        <span>{label}</span>
        {subtitle && <small>{subtitle}</small>}
      </span>
    </button>
  );
}

export function QuickSettings({ onAction }: { onAction: () => void }) {
  const kernel = useKernel();
  const t = useTranslator();
  const volume = useSettings('sound', 'volume');
  const muted = useSettings('sound', 'muted');
  const locale = useSettings('region', 'locale');
  const theme = useEffectiveTheme();
  const settingsInstalled = Boolean(kernel.registry.get('settings'));

  const power = (action: () => void) => () => {
    onAction();
    action();
  };

  return (
    <div className={styles.quick}>
      <div className={styles.volume}>
        <IconButton
          icon={
            muted || volume === 0 ? 'audio-volume-muted-symbolic' : 'audio-volume-high-symbolic'
          }
          label={muted ? t('shell.quickSettings.unmute') : t('shell.quickSettings.mute')}
          onClick={() => {
            void kernel.settings.set('sound', 'muted', !muted);
          }}
        />
        <Slider
          value={volume}
          min={0}
          max={100}
          step={5}
          label={t('shell.quickSettings.volume')}
          onChange={(value) => {
            void kernel.settings.set('sound', 'volume', value);
          }}
        />
      </div>
      <div className={styles.pills}>
        <Pill
          icon="network-wireless-symbolic"
          label={t('shell.quickSettings.network')}
          subtitle="debian-wifi"
          active
          onClick={() => undefined}
        />
        <Pill
          icon={theme === 'dark' ? 'weather-clear-night-symbolic' : 'weather-clear-symbolic'}
          label={t('shell.quickSettings.darkStyle')}
          active={theme === 'dark'}
          onClick={() => {
            void kernel.settings.set('appearance', 'theme', theme === 'dark' ? 'light' : 'dark');
          }}
        />
        <Pill
          icon="preferences-desktop-locale-symbolic"
          label={t('shell.quickSettings.language')}
          subtitle={t('shell.quickSettings.languageName')}
          active={false}
          onClick={() => {
            void kernel.settings.set('region', 'locale', locale === 'pt-BR' ? 'en' : 'pt-BR');
          }}
        />
      </div>
      <div className={styles.footer} role="group" aria-label={t('shell.power.menu')}>
        {settingsInstalled && (
          <IconButton
            icon="open-menu-symbolic"
            label={t('shell.quickSettings.settings')}
            className={styles.round}
            onClick={() => {
              onAction();
              void kernel.launch('settings');
            }}
          />
        )}
        <span className={styles.spacer} />
        <IconButton
          icon="system-lock-screen-symbolic"
          label={t('shell.power.lock')}
          className={styles.round}
          onClick={power(kernel.session.lock)}
        />
        <IconButton
          icon="system-log-out-symbolic"
          label={t('shell.power.logout')}
          className={styles.round}
          onClick={power(kernel.session.logout)}
        />
        <IconButton
          icon="system-reboot-symbolic"
          label={t('shell.power.restart')}
          className={styles.round}
          onClick={power(kernel.session.restart)}
        />
        <IconButton
          icon="system-shutdown-symbolic"
          label={t('shell.power.shutdown')}
          className={styles.round}
          onClick={power(kernel.session.shutdown)}
        />
      </div>
    </div>
  );
}
