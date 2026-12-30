import { BookOpen, Camera, Coffee, Drone, Flame, Flashlight, Headphones, Laptop, Package, Projector, Shirt, Tent } from 'lucide-react'

const ICONS = {
  laptop: Laptop,
  camera: Camera,
  clothes: Shirt,
  headphones: Headphones,
  books: BookOpen,
  drone: Drone,
  projector: Projector,
  tent: Tent,
  stove: Flame,
  torch: Flashlight,
  kettle: Coffee,
}

export function ItemIcon({ name, className = 'size-5', ...props }) {
  const Icon = ICONS[name.trim().toLowerCase()] ?? Package
  return <Icon aria-hidden className={className} {...props} />
}
