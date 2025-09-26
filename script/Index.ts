import {
	btn,
	checkboxcolumn,
	column,
	comp,
	h2,
	mstbar,
	root,
	searchbtn,
	Store,
	table,
	tbar,
	Window
} from "@intermesh/goui";

/**
 * Our Todo model
 */
type Todo = {
	completed: boolean,
	title: string
}

// Create a store for the todo's. Simple all in memory.
const store = new Store<Todo>();

// Load some default todo's
const memoryDb = [
	{
		completed: true,
		title: "Find a great UI framework"
	},
	{
		title: "Implement the search function of this example :)",
		completed: false
	},
	{
		completed: false,
		title: "Think of a great app idea"
	},
	{
		completed: false,
		title: "Write GOUI App"
	},
	{
		completed: false,
		title: "Deploy App"
	}
];

store.loadData(memoryDb)

// Create our table to display and edit the todo's
const todoTbl = table({
	fitParent: true,
	columns: [
		checkboxcolumn({
			sticky: true,
			id: "completed",
			header: `<i class="icon">check</i>`
		}),

		column({
			id: "title",
			header: "Title",
			resizable: true
		}),

		column({
			id: "delete",
			sticky: true,
			width: 20,
			renderer: (columnValue, record, td, table, storeIndex, column) => {
				return btn({
					icon: "delete",
					handler: async ()  => {
						if(await Window.confirm("Are you sure you want to delete it?")) {
							store.removeAt(storeIndex);
						}
					}
				})
			}
		})
	],
	store: store,
	rowSelectionConfig: {multiSelect: true},
	listeners: {

		// Users can edit the todo by double clicking. We attach a listener for the rowdblclick event
		rowdblclick: async ({storeIndex})=> {
			const r = store.get(storeIndex)!, newTitle = await Window.prompt("Edit todo", "Title", r.title);

			if(newTitle) {
				r.title = newTitle;

				store.replaceAt(storeIndex, r);
			}
		}
	}
})

root.items.add(

	comp({width: 600, cls: "vbox"},

		h2("GOUI Todo's"),

		tbar({},
			"->",
			searchbtn(),
			btn({
				icon: "add",
				cls: "filled primary",
				handler: async () => {
					const title = await Window.prompt("New todo", "Title");

					if(title) {
						store.add({
							title: title,
							completed: false
						})
					}
				}
			}),

			// The multiselecttoolbar appears when you select multiple rows
			mstbar({
				table: todoTbl
			},
				"->",
				btn({
					icon: "delete",
					handler: async (btn) => {
						if(await Window.confirm("Are you sure you want to delete the selected rows")) {
							const selectedIndexes = todoTbl.rowSelection!.getSelected().map(s => s.storeIndex).sort().reverse();
							todoTbl.rowSelection!.clear();
							selectedIndexes.forEach(i => {
								todoTbl.store.removeAt(i);
							});
						}
					}
				})
			)
		),

		// put a scrolling container around the table for resizing the columns
		comp({cls: "fit scroll"},
			todoTbl
		)
	)

);


