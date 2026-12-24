# Linear algebra in WebGL

Ten experiments for readers who have edited shaders and want to predict what a line of GLSL will do. Every lesson uses the unit square. The white corner starts at (1, 1), so you can track a particular vertex even when the shape looks the same.

## Run the local reader

From the repository root, run `npm ci` and then `npm run lab:webgl`. It opens the [local reader](http://127.0.0.1:4187/labs/webgl-linear-algebra/). Pick a prediction before revealing the result. Change one control, then try the question at the end before opening its worked answer.

## Learning path

| Lesson | What to predict | What carries forward |
| --- | --- | --- |
| [1. Basis vectors](lessons/01-where-does-the-corner-go.mdx) | Where will the white corner land when an axis tilts? | Read each matrix column as one transformed unit step. |
| [2. Inverse sampling](lessons/02-why-do-checks-get-wider.mdx) | How many checker columns fit after halving the horizontal lookup? | Trace a color boundary backward from a pixel to its pattern coordinate. |
| [3. Dot products](lessons/03-which-edge-gets-brighter.mdx) | Which edge brightens when an arrow rotates? | Turn a position into one number by measuring its offset along a direction. |
| [4. Matrix composition](lessons/04-which-transform-goes-first.mdx) | Do rotating and stretching send the corner to the same place in either order? | Trace the intermediate point. The matrix nearest the column vector acts first. |
| [5. Rotation around a pivot](lessons/05-where-is-the-pivot.mdx) | Where does the corner land when the rotation is pinned at the center? | Subtract the pivot, rotate the offset, then restore the pivot. |
| [6. Points and directions](lessons/06-what-does-w-change.mdx) | Which changes under translation: the corner, the arrow’s components, or both? | Use w = 1 for a point and w = 0 for a displacement. Revisit the offset in lesson five. |
| [7. Perspective division](lessons/07-perspective-division.mdx) | Where does the corner land if only clip-space w doubles? | Divide clip coordinates by w before mapping to the viewport. |
| [8. Perspective projection](lessons/08-perspective-projection.mdx) | Where does the corner land when camera distance doubles? | The projection matrix turns view-space depth into clip w. |
| [9. Field of view](lessons/09-field-of-view.mdx) | Where does the corner land when the lens takes in a wider angle? | Scale clip x and y using the half-angle while clip w stays fixed. |
| [10. Aspect ratio](lessons/10-aspect-ratio.mdx) | Which corner coordinate changes when the viewport widens? | Divide the horizontal projection scale by width / height. |

Lessons 2 and 3 hold the geometry fixed and compute a color per fragment. Lessons 4–6 return to geometry. Lesson 7 follows a vertex from clip space into the viewport. If a prediction surprises you, first identify which quantity the shader changes: a vertex position, a sampling coordinate, a projected distance, or a displacement.

The reader, lesson text, demos, and shaders live together in this directory. The site build starts from the root HTML entry and discovers public articles under `src/content/writings`. This lab has its own local entry.
