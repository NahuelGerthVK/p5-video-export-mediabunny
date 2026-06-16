/* - - Variables - - */
let size;

/* - - Setup - - */
function setup() {
  /* insta 4/5 */
  createCanvas(720, 900);
  noStroke();
}

/* - - Draw - - */
function draw() {
  background(0);

  // pulsing circle
  size = map(sin(frameCount * 0.05), -1, 1, 50, 500);
  fill(255);
  ellipse(width / 2, height / 2, size);
}
