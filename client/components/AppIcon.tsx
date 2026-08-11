"use client";

import { Icon } from "@iconify/react";
import iconConfig from "@/config/icons.json";

type IconKey = keyof typeof iconConfig;

type AppIconProps = {
  name: IconKey;
  className?: string;
  width?: number | string;
  height?: number | string;
};

export function AppIcon({
  name,
  className,
  width = 20,
  height = 20,
}: AppIconProps) {
  const icon = iconConfig[name];

  if (!icon) {
    return null;
  }

  return (
    <Icon icon={icon} className={className} width={width} height={height} />
  );
}
