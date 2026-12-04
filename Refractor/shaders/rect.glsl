// Refractor/Rect

precision mediump float;

#if defined(VERTEX)
    layout(location = 0) in vec2 aVertexPos;

    void main ()
    {
        gl_Position = vec4(vec3(aVertexPos, 1), 1);
    }

#elif defined(FRAGMENT)
    uniform vec4 uColor;
    uniform vec4 uFillColor;
    uniform vec2 uMin;
    uniform vec2 uMax;
    uniform float uThickness;

    out vec4 fragColor;

    void main ()
    {
        float thicknessOffset = uThickness * 0.5;

        if (gl_FragCoord.x >= uMin.x - thicknessOffset && gl_FragCoord.x <= uMax.x + thicknessOffset)
        {
            if (gl_FragCoord.y >= uMin.y - thicknessOffset && gl_FragCoord.y <= uMax.y + thicknessOffset) fragColor = uFillColor;

            if (gl_FragCoord.y >= uMin.y - thicknessOffset && gl_FragCoord.y <= uMin.y + thicknessOffset) fragColor = uColor;
            if (gl_FragCoord.y >= uMax.y - thicknessOffset && gl_FragCoord.y <= uMax.y + thicknessOffset) fragColor = uColor;
        }

        if (gl_FragCoord.y >= uMin.y - thicknessOffset && gl_FragCoord.y <= uMax.y + thicknessOffset)
        {
            if (gl_FragCoord.x >= uMin.x - thicknessOffset && gl_FragCoord.x <= uMin.x + thicknessOffset) fragColor = uColor;
            if (gl_FragCoord.x >= uMax.x - thicknessOffset && gl_FragCoord.x <= uMax.x + thicknessOffset) fragColor = uColor;
        }
    }

#endif