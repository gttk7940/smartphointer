import { useState } from 'react'

const getRoomIdFromUrl = () => new URLSearchParams(window.location.search).get('room')

// スマホ用。URL の ?room=... を返す。URL を直接開いたときなどは null
export const useRoomId = () => useState(getRoomIdFromUrl)[0]

// PC 用。URL に ?room=... がなければ新しく作る
export const useOrCreateRoomId = () => useState(() => getRoomIdFromUrl() ?? crypto.randomUUID())[0]
