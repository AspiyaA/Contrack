const apiUrl = domain + '/TableDisplay/BookingLists';
const element = document.querySelector('#TableContainerBooking');

const dataTableOptions = {
    apiEndpoint: apiUrl,
    /*pageSizes: [5, 10, 20, 30, 50],*/
    pageSize: 20,
    columns: {
        bookingno: {
            title: 'bookingno',
            render: (data, row) => {
                return `<div class="flex flex-col">
                <a class="flex gap-3 items-center text-primary primary-col font-semibold text-sm"href="/Booking/CustomerSelection?refid=${row.containerbookinglist.bookinguuid}">
                      ${row.containerbookinglist.bookingno}
               </a>
              <span class="text-gray-600 text-sm">${row.containerbookinglist.agencyname} </span>

              </div>`;

            }
        },
        customername: {
            title: 'Customer',
            render: (data, row) => {

                const customerName = row.containerbookinglist.customername || '';
                const customerType = (row.containerbookinglist.customertypename || '').trim();

                return `<div class="flex flex-col">
                <a class="flex gap-3 items-center text-gray-900 primary-col font-semibold text-sm"href="/Booking/CustomerSelection?refid=${row.containerbookinglist.bookinguuid}">
                      ${customerName}
               </a>
              <span class="text-gray-600 text-sm">${customerType} </span>

              </div>`;

                //        let typeColor = '#6c757d';

                //        switch (customerType.toUpperCase()) {
                //            case 'SHIPPER':
                //                typeColor = '#0d6efd';
                //                break;
                //            case 'CONSIGNEE':
                //                typeColor = '#fd7e14';
                //                break;
                //            case 'FORWARDER':
                //                typeColor = '#6f42c1';
                //                break;
                //        }
                //        return `
                //     <div style="display:flex; align-items:flex-start; gap:8px; max-width:240px;">
                //     <span style="opacity:0.3; width:3px; height:36px; background:${typeColor};  border-radius:2px;flex-shrink:0; margin-top:2px; "></span>
                //       <div style="display:flex; flex-direction:column; overflow:hidden;" class="gap-1">
                //       <span class="text-gray-900" title="${customerName} "style=" max-width:220px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:14px;  font-weight:600; " >
                //          ${customerName}
                //        </span>
                //           <span style=" font-size:12px; font-weight:600; text-transform:uppercase;color:${typeColor}; line-height:1.2; ">
                //                ${customerType || 'UNKNOWN'}
                //           </span>
                //        </div>
                //          </div>
                //`;
            }
        },

        pol: {
            title: 'POL',

            render: (data, row) => {
                const pol = row.containerbookinglist;
                let flagHtml = '';

                if (pol.pol_countryflag && typeof flagpath !== 'undefined') {
                    flagHtml = ` <img src="${flagpath}${pol.pol_countryflag}"class="w-8 h-8 rounded-full shadow-sm" onerror="this.style.display='none'">`;
                }
                const tooltipId = `pol_tooltip_${pol.pol?.EncryptedValue || row.row_index}`;
                return `<div class="flex gap-2.5 items-start">
                 ${flagHtml}
              <div class="flex flex-col gap-0.5 min-w-0">
                   <span  class="ellipsis text-sm text-gray-900 font-semibold"data-tooltip="#${tooltipId}">${pol.pol_portname}</span>
                    <span class="ellipsis text-sm text-gray-600"data-tooltip="#${tooltipId}"> ${pol.pol_countryname}</span>
             </div>
             <div class="tooltip hidden" id="${tooltipId}" style="z-index:100">
                <div class="flex flex-col gap-0.5">
                    <span class="font-semibold">${pol.pol_portname}</span>
                    <span class="text-xs text-gray-500">${pol.pol_countryname}</span>
               </div>
             </div>

             </div>`;
            },

            createdCell(cell) {
                cell.classList.add('max-w-[220px]', 'align-top');
            }
        },
        pod: {
            title: 'POD',

            render: (data, row) => {
                const pod = row.containerbookinglist;
                let flagHtml = '';

                if (pod.pod_countryflag && typeof flagpath !== 'undefined') {
                    flagHtml = ` <img src="${flagpath}${pod.pod_countryflag}"class="w-8 h-8 rounded-full shadow-sm" onerror="this.style.display='none'">`;
                }
                const tooltipId = `pod_tooltip_${pod.pod?.EncryptedValue || row.row_index}`;
                return `<div class="flex gap-2.5 items-start">
                 ${flagHtml}
              <div class="flex flex-col gap-0.5 min-w-0">
                   <span  class="ellipsis text-sm text-gray-900 font-semibold"data-tooltip="#${tooltipId}">${pod.pod_portname}</span>
                    <span class="ellipsis text-sm text-gray-600"data-tooltip="#${tooltipId}"> ${pod.pod_countryname}</span>
             </div>
             <div class="tooltip hidden" id="${tooltipId}" style="z-index:100">
                <div class="flex flex-col gap-0.5">
                    <span class="font-semibold">${pod.pod_portname}</span>
                    <span class="text-xs text-gray-500">${pod.pod_countryname}</span>
               </div>
             </div>

             </div>`;
            },

            createdCell(cell) {
                cell.classList.add('max-w-[220px]', 'align-top');
            }
        },
        voyagename: {
            title: 'voyagename',

        },
        containerInfo: {
            title: 'Containers / Qty',
            render: (data, row) => {

                var details = row.containerbookinglist.booking_details || "";
                if (details == "")
                    return "";
                var list = details.split(",").map(x => x.trim());
                var tooltipId = "container_tooltip_" + row.containerbookinglist.bookinguuid;

                var firstItem = list[0];
                var extraCount = list.length - 1;

                var html = `
        <div class="flex items-center gap-2 justify-center1 whitespace-nowrap">
            <div  class="py-1 px-2 text-gray-900 text-xs font-semibold badge badge-outline badge-secondary flex items-center gap-1.5"
                style=""
                title="${firstItem.replace('*', ' x ')}">
                <i class="ki-filled ki-cube-2 text-sm flex-shrink-0"></i>
                <span class="truncate">
                    ${firstItem.replace('*', ' x ')}
                </span>
            </div>
            ${extraCount > 0 ? `<div class="text-primary text-xs font-semibold flex-shrink-0">+${extraCount}</div>` : ""}
        </div>`;

                var tooltipHtml = list.map(item => `
            <div class="flex items-center gap-1 text-xs">
                <i class="ki-filled ki-cube-2 text-sm"></i>
                ${item.replace('*', ' x ')}
            </div>
        `).join("");

                if (list.length > 1) {
                    return `
                <span data-tooltip="#${tooltipId}">
                    ${html}
                </span>
                <div class="tooltip" id="${tooltipId}">
                    <div class="flex flex-col gap-1">
                        ${tooltipHtml}
                        <i class="ki-solid ki-information-5 text-lg text-warning"></i>
                    </div>
                </div>`;
                }

                return html;
            }
        },

        createdat: {
            title: 'Created At / By',
            render: (data, row) => {
                return `
            <div class="flex flex-col">
                <span class="text-gray-900 font-semibold text-sm">
                    ${row.containerbookinglist.createdat.Text}
                </span>
                <span class="text-gray-600 text-sm">
                    By ${row.containerbookinglist.createdbyusername}
                </span>
            </div>
        `;
            },
        },
        status: {
            title: 'Status',
            createdCell(cell) {
                cell.classList.add('text-center');
            },
        },
        action: {
            title: 'Action',
            render: (data, row) => {
                if (row.menu && row.menu.edit) {
                    return `
                    <div class="menu justify-center" data-menu="true">
                        <div class="menu-item menu-item-dropdown" data-menu-item-offset="0, 10px" data-menu-item-placement="bottom-end" data-menu-item-placement-rtl="bottom-start" data-menu-item-toggle="dropdown" data-menu-item-trigger="click|lg:click">
                            <button class="menu-toggle btn btn-sm btn-icon btn-light btn-clear">
                                <i class="ki-filled ki-dots-vertical"></i>
                            </button>
                            <div class="menu-dropdown menu-default w-full max-w-[200px]" data-menu-dismiss="true">
                                <div class="menu-item">
                                    <a class="menu-link" href="javascript:void(0);" onclick="DisableLocation('${row.containerbookinglist.bookingid.EncryptedValue}', '${row.containerbookinglist.bookinguuid}')">
                                    <span class="menu-icon">
                                             <i class="ki-filled ki-trash text-danger"></i>
                                        </span>
                                        <span class="menu-title text-danger">
                                           Delete
                                        </span>
                                    </a>
                                </div>

                            </div>
                        </div>
                    </div>`;
                }
                return '<span class="text-gray-400">-</span>';
            },
            createdCell(cell) {
                cell.classList.add('text-center');
            }
        }
    },
};

const dataTable = new KTDataTable(element, dataTableOptions);

$(document).ready(function () {

    $("#ddlPOLFilter").portSelect2();
    $("#ddlPODFilter").portSelect2();

});

