import styles from './ActionButton.module.css';
export default function ActionButton({
  children,
  variant = 'primary',
  className = '',
  ...props
}) {
  const variants = {
    primary: 'bg-spotify-green-bright text-spotify-black hover:bg-spotify-green',
    secondary:
      'border border-spotify-font-gray text-spotify-silver hover:border-spotify-silver',
    quiet: 'text-spotify-silver hover:text-spotify-silver',
  };
  return (
    <button className={`${styles.button} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
