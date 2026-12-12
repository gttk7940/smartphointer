import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'

// デザイン案（黒と赤の 2 色、Noto Sans JP + Space Grotesk）に合わせたテーマ。
// 画面側では色コードを直接書かず、ここで定義したトークンを使う。
const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        // ポインタやアクセントに使う赤。500 がデザイン案の基準色。
        brand: {
          50: { value: '#FDEDEF' },
          100: { value: '#FBD5DA' },
          200: { value: '#F6AAB5' },
          300: { value: '#F07D8E' },
          400: { value: '#EB5469' },
          500: { value: '#E5334B' },
          600: { value: '#D01F38' },
          700: { value: '#B3122B' },
          800: { value: '#8E1226' },
          900: { value: '#660D1B' },
          950: { value: '#3F0811' },
        },
        // Chakra 標準のグレーを、デザイン案の青みがかったグレーに置き換える。
        // bg.muted や border など Chakra の既定の色もこのグレーを参照する。
        gray: {
          50: { value: '#F6F7FA' },
          100: { value: '#F1F2F6' },
          200: { value: '#E6E8EE' },
          300: { value: '#D9DCE3' },
          400: { value: '#9AA0AE' },
          500: { value: '#6B7180' },
          600: { value: '#4B5160' },
          700: { value: '#363B47' },
          800: { value: '#22252E' },
          900: { value: '#14171F' },
          950: { value: '#0B0D12' },
        },
      },
      fonts: {
        heading: { value: "'Space Grotesk', 'Noto Sans JP', sans-serif" },
        body: { value: "'Noto Sans JP', sans-serif" },
      },
    },
    semanticTokens: {
      colors: {
        // 文字色の既定を真っ黒ではなくデザイン案の黒にする。
        fg: {
          DEFAULT: { value: { _light: '{colors.gray.900}', _dark: '{colors.gray.50}' } },
        },
        // colorPalette="brand" で Button などに赤を使えるようにする。
        brand: {
          solid: { value: '{colors.brand.500}' },
          contrast: { value: 'white' },
          fg: { value: { _light: '{colors.brand.700}', _dark: '{colors.brand.300}' } },
          muted: { value: { _light: '{colors.brand.100}', _dark: '{colors.brand.900}' } },
          subtle: { value: { _light: '{colors.brand.50}', _dark: '{colors.brand.950}' } },
          emphasized: { value: { _light: '{colors.brand.200}', _dark: '{colors.brand.800}' } },
          focusRing: { value: '{colors.brand.500}' },
        },
      },
    },
  },
})

export const system = createSystem(defaultConfig, config)
