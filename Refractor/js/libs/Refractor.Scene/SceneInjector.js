class SceneInjector
{
    static async GameObject (...data)
    {
        for (let i = 0; i < data.length; i++)
        {
            data[i].__isPrefab = true;

            console.log(data[i].parent, SceneBank.a);

            let objParent = null;
            if (data[i].parent != null) objParent = SceneBank.FindByID(data[i].parent).transform;
            data[i].parent = undefined;

            const gameObj = await Instantiate(data[i], objParent, null, null);

            SceneBank.Add(data[i].id, gameObj);
        }
    }

    static async Grid (...data)
    {
        for (let i = 0; i < data.length; i++) data[i].components.push({ type: "GridRenderer" });

        await this.GameObject(...data);
    }

    static Destroy (id)
    {
        const obj = SceneBank.Remove(id);

        if (obj == null) return;

        GameObject.Destroy(obj);
    }

    static DestroyAll ()
    {
        const objs = SceneBank.RemoveAll();

        for (let i = 0; i < objs.length; i++) GameObject.Destroy(objs[i]);
    }

    static async Resources (...paths)
    {
        for (let i = 0; i < paths.length; i++)
        {
            await Resources.Load(paths[i]);

            window.parent.RefractBack(`Refractor.FindEmbed(${window.refractorID}).onResourceLoad.Invoke("${paths[i]}")`);
        }
    }
}