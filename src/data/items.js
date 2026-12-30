const item = (name, weight, value) => ({ id: name.toLowerCase(), name, weight, value })

/** The holiday packing story used on Home and in Basics. */
export const TRIP = {
  capacity: 10,
  currency: true,
  items: [item('Laptop', 3, 3000), item('Camera', 2, 2000), item('Clothes', 4, 1000), item('Headphones', 1, 500), item('Books', 5, 800)],
}

/** The small set used for the DP table. Two different packs tie for best here. */
export const LESSON = {
  capacity: 5,
  currency: false,
  items: [item('Laptop', 3, 30), item('Camera', 2, 20), item('Clothes', 4, 40), item('Headphones', 1, 10)],
}

/** Built so that all three greedy rules miss the best pack. */
export const TRAP = {
  capacity: 10,
  currency: true,
  items: [item('Drone', 6, 600), item('Projector', 8, 660), item('Tent', 5, 480), item('Stove', 5, 480), item('Torch', 1, 50)],
}

/** Practice sets, different from the lesson so answers cannot be remembered. */
export const PREDICT = {
  capacity: 6,
  currency: false,
  items: [item('Torch', 2, 3), item('Kettle', 3, 4), item('Tent', 4, 5)],
}
export const DECIDE = {
  capacity: 7,
  currency: false,
  items: [item('Torch', 1, 1), item('Camera', 3, 4), item('Stove', 4, 5), item('Tent', 5, 7)],
}

/** Two items, used to trace the Python code line by line. */
export const MINI = {
  capacity: 3,
  currency: false,
  items: [item('Headphones', 1, 10), item('Camera', 2, 20)],
}

export const money = (value, currency) => (currency ? `RM${value.toLocaleString('en-MY')}` : value.toLocaleString('en-MY'))
