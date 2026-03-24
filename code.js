const window_opt = { themeColors: true, width: 800, height: 600 };

jsDesign.showUI(__html__, window_opt);

const signals = {};

const log = console.log

jsDesign.ui.onmessage = ({ signal, data }) => {

    console.log("signal: ", signal)

    switch (signal) {
        case "log":
            console.log(data);
            break;
        default:
            if (signal in signals) {
                if (signals[signal])
                    signals[signal].forEach((listener) => { try { listener(data) } catch (e) { console.log(e) } });
            }
            break;
    }
};

jsDesign.on("selectionchange", () => {
    for (const node of jsDesign.currentPage.selection) {
        console.log(node);
        console.log(node.toString());
    }
})

function on(signal, listener) {
    if (!signals[signal]) {
        signals[signal] = [];
    }
    signals[signal].push(listener);
}

function emit(signal, data, is_local = false) {
    if (!is_local) {
        jsDesign.ui.postMessage({
            signal: signal,
            data: data
        });
    } else {
        jsDesign.ui.onmessage({
            signal: signal,
            data: data
        });
    }
}

function update_selections() {

    const selections = jsDesign.currentPage.selection;
    console.log("selectionchange", selections);

    const nodes = [];

    for (const selection of selections) {

        function push_itme(node) {
            if (node.type != 'COMPONENT') {
                nodes.push({
                    id: node.id,
                    name: node.name
                })
            }

            if (node.children)
                node.children.forEach(push_itme)
        }

        push_itme(selection)
    }

    emit("update-selection", nodes);
}

jsDesign.on("selectionchange", function () {
    update_selections()
})
update_selections();

on("rename", function (nodes) {

    for (const node of nodes) {
        const item = jsDesign.getNodeById(node.id)
        if (item && "new_name" in node)
            item.name = node.new_name
    }

    update_selections()
})