attribute vec2 position;
// x enables rotation, yz hold the scale factors, w selects the order.
uniform vec4 controls;
void main() {
  mat2 R = controls.x > 0.5 ? mat2(0., 1., -1., 0.) : mat2(1.);
  mat2 S = mat2(controls.y, 0., 0., controls.z);
  vec2 point = controls.w < 0.5 ? S * R * position : R * S * position;
  gl_Position = vec4(point / 2.5, 0., 1.);
}
