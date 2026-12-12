import type { FC } from 'react'
import { isMobile } from "react-device-detect";
import { Monitor } from './monitor/Monitor';
import { Controller } from './controller/Controller';

export const App: FC = () => {
  if (isMobile) {
    return <Controller />
  }
  return <Monitor />
}
