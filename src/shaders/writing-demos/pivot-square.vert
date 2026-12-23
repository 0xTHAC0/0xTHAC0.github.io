attribute vec2 position;
uniform vec3 pivotAndAngle;

void main() {
  vec2 pivot = pivotAndAngle.xy;
  float angle = pivotAndAngle.z;
  float c = cos(angle);
  float s = sin(angle);
  mat2 R = mat2(c, s, -s, c);
  vec2 point = pivot + R * (position - pivot);
  gl_Position = vec4(point / 1.75, 0.0, 1.0);
}
