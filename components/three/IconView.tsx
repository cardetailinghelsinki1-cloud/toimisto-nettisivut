"use client";

import { PerspectiveCamera, View } from "@react-three/drei";
import type { ServiceIcon } from "@/lib/site";
import ParticleIcon from "./ParticleIcon";

type Props = {
  icon: ServiceIcon;
  count: number;
  hovered: React.RefObject<boolean>;
  still?: boolean;
  className?: string;
};

/** Kortin sisällä oleva "ikkuna" yhteiseen ikonicanvasiin. */
export default function IconView({ icon, count, hovered, still, className }: Props) {
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 0, 3.7]} fov={35} />
      <ParticleIcon icon={icon} count={count} hovered={hovered} still={still} />
    </View>
  );
}
