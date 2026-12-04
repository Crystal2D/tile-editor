// Refractor/Grid

precision mediump float;

#if defined(VERTEX)
    layout(location = 0) in vec2 aVertexPos;

    void main ()
    {
        gl_Position = vec4(vec3(aVertexPos, 1), 1);
    }

#elif defined(FRAGMENT)
    uniform vec4 uColor;
    uniform vec2 uOffset;
    uniform vec2 uSize;
    uniform float uThickness;
    
    out vec4 fragColor;
    
    void main ()
    {
        float x = gl_FragCoord.x - uOffset.x;
        float y = gl_FragCoord.y - uOffset.y;
    
        if (mod(x + uThickness * 0.5, uSize.x) <= uThickness || mod(y + uThickness * 0.5, uSize.y) <= uThickness) fragColor = uColor;
    }

#endif