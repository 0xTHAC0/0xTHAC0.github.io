precision mediump float;
varying vec2 square;
uniform vec2 direction;

void main() {
  vec2 offset = square - vec2(0.5);
  float projection = dot(offset, direction);
  float span = abs(direction.x) + abs(direction.y);
  float brightness = 0.5 + projection / span;
  gl_FragColor = vec4(mix(vec3(0.08, 0.13, 0.15), vec3(0.68, 0.96, 0.84), brightness), 1.0);
}
