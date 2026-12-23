attribute vec2 position;
uniform vec3 controls; // Translation in xy; z selects the arrow's display anchor.
varying vec2 grid;
varying vec2 corner;
varying vec2 direction;
varying vec2 tail;

void main() {
  mat3 T = mat3(vec3(1.0, 0.0, 0.0),
                vec3(0.0, 1.0, 0.0),
                vec3(controls.xy, 1.0));
  corner = (T * vec3(1.0, 1.0, 1.0)).xy;
  direction = (T * vec3(1.0, 1.0, 0.0)).xy;
  tail = controls.z > 0.5 ? (T * vec3(0.0, 0.0, 1.0)).xy : vec2(-1.5);
  // This quad covers the diagram. The fragment shader draws in grid units.
  grid = (2.0 * position - 1.0) * 2.5;
  gl_Position = vec4(2.0 * position - 1.0, 0.0, 1.0);
}
