precision mediump float;
varying vec2 local;

void main() {
  vec2 cell = fract(local * 4.0);
  float line = 1.0 - smoothstep(0.0, 0.035, min(cell.x, cell.y));
  vec3 fill = mix(vec3(0.12, 0.42, 0.38), vec3(0.52, 0.82, 0.72), line);
  gl_FragColor = vec4(fill, 1.0);
}
