attribute vec2 position;
uniform vec2 camera; // Distance along the optical axis, vertical field of view in degrees.
varying vec2 local;

void main() {
  local = position;
  // Square viewport. GLSL takes matrix columns.
  float focalScale = 1.0 / tan(radians(camera.y) * 0.5);
  const float nearPlane = 0.5;
  const float farPlane = 10.0;
  float depthScale = -(farPlane + nearPlane) / (farPlane - nearPlane);
  float depthOffset = -2.0 * farPlane * nearPlane / (farPlane - nearPlane);
  mat4 projection = mat4(
    focalScale, 0.0, 0.0, 0.0,
    0.0, focalScale, 0.0, 0.0,
    0.0, 0.0, depthScale, -1.0,
    0.0, 0.0, depthOffset, 0.0
  );
  vec4 viewPosition = vec4(position, -camera.x, 1.0);
  gl_Position = projection * viewPosition;
}
