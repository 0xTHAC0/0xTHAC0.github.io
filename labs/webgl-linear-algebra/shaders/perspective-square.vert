attribute vec2 position;
uniform float clipW;
varying vec2 local;

void main() {
  local = position;
  gl_Position = vec4(position, 0.0, clipW);
}
