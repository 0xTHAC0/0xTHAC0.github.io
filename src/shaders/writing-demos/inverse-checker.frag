precision mediump float;
varying vec2 square;
uniform mat2 inverseScale;

void main() {
  vec2 pattern = inverseScale * square;
  vec2 cell = floor(8.0 * pattern);
  float odd = mod(cell.x + cell.y, 2.0);
  gl_FragColor = vec4(mix(vec3(0.14, 0.28, 0.29), vec3(0.58, 0.87, 0.78), odd), 1.0);
}
