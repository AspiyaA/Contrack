const apiUrl = domain + '/TableDisplay/PurchaseOrderList';
const element = document.querySelector('#TablePurchaseOrderList');

const dataTableOptions = {
    apiEndpoint: apiUrl,
    /*pageSizes: [5, 10, 20, 30, 50],*/
    pageSize: 20,
    stateSave: false,
    columns: {
        VendorName: {
            title: 'vendor_name',
            render: (data, row) => {
                const vendor_name = row.VendorName;
                return '<a class="text-sm font-medium text-gray-900 hover:text-primary-actives" href="#">' +
                    vendor_name + '</a> <br> <span class="text-xs font-normal text-gray-700"> No Ratings </span > ';
            },
        },
        PoCode: {
            title: 'pocode',
            render: (data, row) => {
                return `<span class="flex items-center grow1 gap-2.5">
                            <span class="flex flex-col gap-0.5">
                                <span class="flex gap-1">
                                <a class="text-primary btn-link1 text-sm1" style="border-bottom:0;" href="` + ("/PO/Create?refid=" + row.PoUuid + "") + `">
                                    `+ row.PoCode + `
                                </a>
                                ` + (row.IsDirectPO ? `<span class="text-warning">(D)</span>` : ``) + `
                                </span>
                                <span data-tooltip="#advanced_Agency_` + row.PoUuid + `" class="text-xs text-gray-700 font-normal ellipsis">
                                    ` + row.AgencyName + `
                                </span>
                            </span>
                        </span>` +
                    `<div class="tooltip" id="advanced_Agency_` + row.PoUuid + `">
                            <div class="flex  items-center gap-1">` + row.AgencyName + `<i class="ki-solid ki-information-5 text-lg text-warning">
                            </i>
                            </div>
                        </div>`;
                return '<a class="text-primary btn-link" href="/PO/Create?refid=' + row.PoUuid + '">' + row.PoCode + '</a>';
            },
            createdCell(cell) {
                cell.classList.add('text-center1');
            },
        },

        NoOfItems: {
            title: 'no_of_items',
            render: (data, row) => {
                const itemCountText = row.NoOfItems + ' Items';
                const jobIdText = row.JobId ? '<span class="text-xs text-gray-500">Job ID : ' + row.JobId + '</span>' : '';
                return '<div class="flex flex-col gap-0.5"><span class="text-sm font-medium">' + itemCountText + '</span>' + jobIdText + '</div>';
            },
            createdCell(cell) {
                cell.classList.add('text-center');
            },
        },
        CreatedAt: {
            title: 'createdat',
            render: (data, row) => {
                return `<div class="flex items-center gap-2.5">
                      <div class="flex flex-col gap-0.5">
                        <span class="flex items-center gap-1.5 leading-none font-medium text-sm text-gray-900">
                           ` + row.IssueDateTimeString + `
                        </span>
                        <span class="text-center1 text-2sm text-gray-600 font-normal">
                           ` + row.TimeAgo + `
                       </span>
                     </div>
                </div>`;
            },
            createdCell(cell) {
                cell.classList.add('nowrap');
            },
        },
        CreatedByFullName: {
            title: 'createdby',
        },
        StatusNameStyling: {
            title: 'statusname',
            render: (data, row) => {
                return '<span>' + row.StatusNameStyling + '</span>';
            },
            createdCell(cell) {
                cell.classList.add('text-center');
                cell.classList.add('nowrap');
            },
        },


        Formatted: {
            title: 'total_amount',
            render: (data, row) => {
                var output = "";
                output = `<div class="flex flex-col gap-0.5">
                        <span class="font-medium text-md text-gray-900">
                            <span class="text-xs text-gray-600">`
                    + row.Currency +
                    `</span> ` + row.InvoiceAmountFormatted + `
                        </span>`;
                output += `</div>`;
                return output;
            },
            createdCell(cell) {
                cell.classList.add('text-end');
                cell.classList.add('nowrap');
            },
        },
    },
};

const dataTable = new KTDataTable(element, dataTableOptions);
dataTable.on('draw', () => {
    if (dataTable._data.length === 0) {
        // No rows found
        $('.carddatatable').hide();   // hide datatable
        $('.emptydatatable').show();       // show custom empty state
    } else {
        $('.emptydatatable').hide();
        $('.carddatatable').show();
    }
});