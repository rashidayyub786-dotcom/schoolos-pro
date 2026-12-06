interface IconProps {
  name: string;
  className?: string;
}

// Shows one Material Symbols icon, e.g. <Icon name="school" className="text-[18px]" />
export default function Icon({ name, className = '' }: IconProps) {
  return <span className={`material-symbols-outlined ${className}`}>{name}</span>;
}
