import React from 'react';
import { Role } from '../types';
import {
  BeautyIcon,
  JiaowuIcon,
  XuewuIcon,
  HRIcon,
  ChunaIcon,
  MeigongIcon
} from '../game-hud-staff-icons/components/SVGIcons';

const ROLE_ICON_MAP: Record<Role, React.FC> = {
  [Role.BEAUTY]: BeautyIcon,
  [Role.JIAOWU]: JiaowuIcon,
  [Role.XUEWU]: XuewuIcon,
  [Role.HR]: HRIcon,
  [Role.CHUNA]: ChunaIcon,
  [Role.MEIGONG]: MeigongIcon
};

type RoleIconProps = {
  role: Role;
  className?: string;
};

export const RoleIcon: React.FC<RoleIconProps> = ({ role, className }) => {
  const Icon = ROLE_ICON_MAP[role];
  return (
    <span className={['inline-flex', className].filter(Boolean).join(' ')} aria-hidden="true">
      <Icon />
    </span>
  );
};
