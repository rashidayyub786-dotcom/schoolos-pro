export default function StudentAvatar({ name, src, size = 40 }: { name: string; src?: string; size?: number }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const style = { width: size, height: size };
  return src ? (
    <img src={src} alt={name} style={style} className="rounded-full object-cover shrink-0" />
  ) : (
    <div style={style} className="rounded-full bg-primary-fixed text-primary font-bold flex items-center justify-center text-xs shrink-0">{initials || '?'}</div>
  );
}
