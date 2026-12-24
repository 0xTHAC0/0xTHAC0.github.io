precision highp float;
varying vec2 grid;
varying vec2 corner;
varying vec2 direction;
varying vec2 tail;

void main() {
  vec2 cell = grid - (corner - vec2(1.0));
  float edge = min(min(cell.x, 1.0-cell.x), min(cell.y, 1.0-cell.y));
  vec4 color = vec4(0.0);
  if (edge >= 0.0) {
    color = vec4(mix(vec3(0.56,0.90,0.83), vec3(0.17,0.37,0.36), smoothstep(0.01,0.025,edge)), 1.0);
  }
  vec2 axis = normalize(direction);
  vec2 offset = grid - tail;
  float along = dot(offset, axis);
  float across = abs(dot(offset, vec2(-axis.y, axis.x)));
  float toTip = length(direction) - along;
  if (along >= 0.0 && toTip >= 0.0 &&
      (across < 0.022 || (toTip < 0.18 && across < 0.5 * toTip))) {
    color = vec4(1.0, 0.71, 0.45, 1.0);
  }
  if (distance(grid, corner) < 0.05) color = vec4(1.0);
  gl_FragColor = color;
}
