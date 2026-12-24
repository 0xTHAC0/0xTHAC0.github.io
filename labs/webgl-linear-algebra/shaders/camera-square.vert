attribute vec2 position;
uniform float distanceToCamera;
varying vec2 local;

void main() {
  local = position;
  // Square viewport, 90-degree vertical field of view. GLSL takes columns.
  const float nearPlane = 0.5;
  const float farPlane = 10.0;
  float depthScale = -(farPlane + nearPlane) / (farPlane - nearPlane);
  float depthOffset = -2.0 * farPlane * nearPlane / (farPlane - nearPlane);
  mat4 projection = mat4(
    1.0, 0.0, 0.0, 0.0,
    0.0, 1.0, 0.0, 0.0,
    0.0, 0.0, depthScale, -1.0,
    0.0, 0.0, depthOffset, 0.0
  );
  vec4 viewPosition = vec4(position, -distanceToCamera, 1.0);
  gl_Position = projection * viewPosition;
}
