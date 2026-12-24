import { useEffect, useRef } from 'react'
import { Geometry, Mesh, Program, Renderer } from 'ogl'

const fullscreenVertex = `attribute vec2 position;
        varying vec2 square;
        void main() {
          square = position;
          gl_Position = vec4(2.0 * position - 1.0, 0.0, 1.0);
        }`

export function UnitSquareCanvas({
  vertex = fullscreenVertex,
  fragment,
  uniform,
  value,
  aspect = 1,
}: {
  aspect?: number
  vertex?: string
  fragment: string
  uniform: string
  value: number | number[]
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<{
    renderer: Renderer
    mesh: Mesh
    program: Program
  } | null>(null)
  useEffect(() => {
    const element = canvas.current
    if (!element?.getContext('webgl', { alpha: true })) return
    const renderer = new Renderer({
      canvas: element,
      width: 640,
      height: 640,
      webgl: 1,
      alpha: true,
    })
    const gl = renderer.gl
    const geometry = new Geometry(gl, {
      position: {
        size: 2,
        data: new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]),
      },
    })
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: { [uniform]: { value: [] } },
    })
    scene.current = {
      renderer,
      mesh: new Mesh(gl, { program, geometry }),
      program,
    }
    return () => {
      geometry.remove()
      program.remove()
      scene.current = null
    }
  }, [vertex, fragment, uniform])
  useEffect(() => {
    const current = scene.current
    if (!current) return
    const width = Math.round(640 * aspect)
    if (current.renderer.width !== width) current.renderer.setSize(width, 640)
    current.program.uniforms[uniform].value = value
    current.renderer.render({ scene: current.mesh, frustumCull: false })
  }, [vertex, fragment, uniform, value, aspect])
  return <canvas ref={canvas} aria-hidden="true" />
}
