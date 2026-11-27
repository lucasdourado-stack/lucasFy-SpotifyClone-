import IconButton from './IconButton';
import expandIcon from '../../assets/expand.png';
import minimizeIcon from '../../assets/minimize.png';

export default function PanelExpandButton({ expanded, ...props }) {
  return (
    <IconButton aria-expanded={expanded} {...props}>
      <img
        src={expanded ? minimizeIcon : expandIcon}
        alt=""
        className="size-5 object-contain invert"
      />
    </IconButton>
  );
}
