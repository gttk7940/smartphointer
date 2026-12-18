// 時間はすべてミリ秒で扱う。画面に出す数字（秒）に直すのは countOf だけ

// 盤面の 1 辺のマスの数（5 × 5）
export const gridSize = 5

// ゲームを進める間隔。この間隔ごとに、残り時間を減らしたり数字を出したりする
export const advanceInterval = 100

// 数字が出てから 0 になるまでの時間。5 から 1 秒ごとに 1 ずつ減り、0 になるとゲームオーバー
export const countdownDuration = 5000

// 残り時間を、画面に出す数字に直す。切り上げるので、残り 4001〜5000 は 5、1〜1000 は 1、0 は 0 になる
// 数字ごとの色。0 に近づくほど赤くして、急ぐべきマスを目立たせる。添字が数字に対応する
export const countColors = ['red.600', 'orange.600', 'yellow.600', 'yellow.500', 'green.500', 'green.600']

export const countOf = (remaining: number) => Math.ceil(remaining / 1000)

// 数字が出る間隔。時間がたつほど短くなり、30 秒で半分になる
// 例：開始時 1500、30 秒後 750、60 秒後 500
export const appearIntervalAt = (elapsed: number) => 1500 / (1 + elapsed / 30000)

// 空いているマス（null）の中から、1 つを等しい確率で選んで番号を返す。空きがなければ undefined
// random は Math.random() と同じく 0 以上 1 未満の数
export const pickEmptyCell = (cells: (number | null)[], random: number): number | undefined => {
  // flatMap は、各要素から返した配列をつなげる。空きマスなら [番号]、埋まっていれば [] を返すので、空きマスの番号だけが残る
  const emptyCells = cells.flatMap((remaining, cellIndex) => (remaining === null ? [cellIndex] : []))
  return emptyCells[Math.floor(random * emptyCells.length)]
}
