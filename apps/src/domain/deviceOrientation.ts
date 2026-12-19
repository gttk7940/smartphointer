export type DeviceOrientationData = {
  alpha: number | null
  beta: number | null
}

export type DeviceOrientationEventWithRequestPermission = DeviceOrientationEvent & {
  requestPermission?: () => Promise<PermissionState>
}
