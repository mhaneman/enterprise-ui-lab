Ext.onReady(function() {
    Ext.QuickTips.init();

    var store = new Ext.data.JsonStore({
        url: '/api/tasks',
        root: 'data',
        totalProperty: 'total',
        idProperty: 'id',
        autoLoad: true,
        fields: ['id', 'title', 'status', 'priority']
    });

    var grid = new Ext.grid.GridPanel({
        id: 'task-grid',
        store: store,
        title: 'Task Tracker (Ext JS 3.4 + Spring Boot + Postgres)',
        height: 450,
        width: 750,
        renderTo: Ext.getBody(),
        loadMask: true,
        columns: [
            { header: 'ID', dataIndex: 'id', width: 50 },
            { header: 'Title', dataIndex: 'title', width: 350 },
            { header: 'Status', dataIndex: 'status', width: 150 },
            { header: 'Priority', dataIndex: 'priority', width: 150 }
        ],
        tbar: [{
            text: 'Add Task',
            handler: function() { openTaskWindow(); }
        }, {
            text: 'Delete Selected',
            handler: function() {
                var rec = grid.getSelectionModel().getSelected();
                if (!rec) return;
                Ext.Ajax.request({
                    url: '/api/tasks/' + rec.get('id'),
                    method: 'DELETE',
                    success: function() { store.reload(); }
                });
            }
        }]
    });

    function openTaskWindow() {
        var form = new Ext.form.FormPanel({
            baseCls: 'x-plain',
            labelWidth: 75,
            items: [{
                xtype: 'textfield',
                fieldLabel: 'Title',
                name: 'title',
                allowBlank: false,
                anchor: '100%'
            }, {
                xtype: 'combo',
                fieldLabel: 'Status',
                name: 'status',
                mode: 'local',
                triggerAction: 'all',
                editable: false,
                store: ['Open', 'In Progress', 'Done'],
                value: 'Open',
                anchor: '100%'
            }, {
                xtype: 'combo',
                fieldLabel: 'Priority',
                name: 'priority',
                mode: 'local',
                triggerAction: 'all',
                editable: false,
                store: ['Low', 'Medium', 'High'],
                value: 'Medium',
                anchor: '100%'
            }]
        });

        var win = new Ext.Window({
            title: 'New Task',
            width: 350,
            height: 200,
            modal: true,
            layout: 'fit',
            padding: 10,
            items: form,
            buttons: [{
                text: 'Save',
                handler: function() {
                    if (!form.getForm().isValid()) return;
                    Ext.Ajax.request({
                        url: '/api/tasks',
                        method: 'POST',
                        jsonData: form.getForm().getValues(),
                        success: function() {
                            store.reload();
                            win.close();
                        }
                    });
                }
            }]
        });
        win.show();
    }
});
