class SceneBank
{
    static #objs = new Map();
    static #ordered = [];

    static get a ()
    {
        return this.#objs;
    }

    static Add (id, obj)
    {
        this.#objs.set(id, obj);
    }

    static FindByID (id)
    {
        return this.#objs.get(id);
    }

    static Remove (id)
    {
        if (!this.#objs.has(id)) return null;

        const obj = this.FindByID(id);
        this.#objs.delete(id);

        const ordered = this.#ordered.find(item => item.id === id);
        if (ordered != null) this.#ordered.splice(this.#ordered.indexOf(ordered), 1);

        return obj;
    }

    static RemoveAll ()
    {
        GameObject.FindComponents("MainInput")[0].ClearActions();

        SceneModifier.UnfocusTilemap();
        SceneModifier.UnfocusGrid();

        const objs = this.#objs.map(item => item.gameObject);

        this.#objs = new Map();
        this.#ordered = [];

        return objs;
    }

    static SetOrdering (id, index)
    {
        const obj = this.#ordered.find(item => item.id === id);

        if (obj != null && obj.index !== index) obj.index = index;
        else if (obj == null) this.#ordered.push({
            id: id,
            index: index,
            gameObject: this.FindByID(id)
        });

        this.#ordered.sort((a, b) => b.index - a.index);
    }

    static SortOrdering ()
    {
        for (let i = 0; i < this.#ordered.length; i++)
        {
            const renderer = this.#ordered[i].gameObject.GetComponent(RendererBase);

            if (renderer != null) renderer.RecalcBounds();
        }
    }
}