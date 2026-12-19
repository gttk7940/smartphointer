import { useState } from 'react'
import type { Angles } from '../domain/pointer'

// iOS Safari だけにある関数で、TypeScript の型定義には含まれていない
type DeviceOrientationEventWithRequestPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<PermissionState>
}

export const useDeviceOrientation = () => {
  const [angles, setAngles] = useState<Angles | null>(null)
  const [isPermitted, setIsPermitted] = useState(false)

  // Controller は一度表示されると消えないため、登録したイベントは解除しない（useEffect の後片付けが要らない）
  const startListening = () => {
    window.addEventListener('deviceorientation', ({ alpha, beta }) => {
      if (alpha === null || beta === null) return
      setAngles({ alpha, beta })
    })
    setIsPermitted(true)
  }

  const requestPermission = () => {
    const { DeviceOrientationEvent } = window as unknown as {
      DeviceOrientationEvent?: DeviceOrientationEventWithRequestPermission
    }
    if (typeof DeviceOrientationEvent?.requestPermission !== 'function') {
      startListening()
      return
    }
    DeviceOrientationEvent.requestPermission()
      .then((permissionState) => {
        if (permissionState === 'granted') {
          startListening()
        } else {
          window.alert('センサーの使用が許可されませんでした。')
        }
      })
      .catch(console.error)
  }

  return { angles, isPermitted, requestPermission }
}
