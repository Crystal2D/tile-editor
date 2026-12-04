// Refractor/Circle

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
    uniform vec2 uPosition;
    uniform float uRadius;
    uniform float uThickness;

    out vec4 fragColor;

    void main ()
    {
        float thicknessOffset = uThickness * 0.5;

        float distance = distance(vec2(gl_FragCoord), uPosition);

        fragColor = vec4(vec3(uColor), uColor.a * (1.0 - distance + uRadius + thicknessOffset));

        if (distance < uRadius - thicknessOffset)
        {
            vec4 fillColor = uFillColor.a > 0.0 ? uFillColor : vec4(vec3(uColor), 0.0);
            float factor = max(1.0 - (uRadius - thicknessOffset) + distance, 0.0);

            fragColor = mix(fillColor, uColor, factor);
        }
    }

#endif