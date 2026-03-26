let dataTable;
$(document).ready(function () {
    initContainerTable();
    $(".select2").select2({ width: '100%' });
});
const apiUrl = domain + '/TableDisplay/Containers';
const element = document.querySelector('#TableContainers');
function initContainerTable() {
    if (!element) return;
    const dataTableOptions = {
        apiEndpoint: apiUrl,
        pageSize: 20,
        stateSave: false,
        columns: {
            equipmentno: {
                title: 'Equipment No',
                render: (data, row) => {
                    let containerId = row.containerid?.EncryptedValue || row.containeruuid || "";
                    let ageText = row.manufacturedate?.SubText || 'N/A';
                    var age = "/assets/img/agebar1.svg";
                    var agetext = "A+";
                    if (row.ageinyears >= 12) { age = "/assets/img/agebar5.svg"; agetext = "D"; }
                    else if (row.ageinyears >= 7) { age = "/assets/img/agebar4.svg"; agetext = "C"; }
                    else if (row.ageinyears >= 3) { age = "/assets/img/agebar3.svg"; agetext = "B"; }
                    else if (row.ageinyears >= 1) { age = "/assets/img/agebar2.svg"; agetext = "A"; }

                    return `
                    <div class='flex gap-3'>
                        <img src='${age}'/>
                        <div class="flex flex-col gap-0.5">
                            <a class="text-primary font-semibold hover:text-primary-active" href="javascript:void(0);" onclick="OpenContainerModal('${containerId}')">
                                ${row.equipmentno}
                            </a>
                            <span class="text-gray-600 text-sm font-medium flex items-center gap-1.5">
                                 ${agetext} <span class="smalldot"></span> ${ageText}
                            </span>
                        </div>
                    </div>`;
                }
            },
            Damage: {
                title: 'Damage',
                render: (data, row) => row.isdamaged ? `<img src="/assets/img/explaim.svg" class="listdamage" />` : '',
                createdCell(cell) { cell.classList.add('text-center', 'none'); }
            },
            model: {
                title: 'Model',
                render: (data, row) => {
                    const iso = row.model_iso_code || '-';
                    const details = (row.sizename || '') + ' ' + (row.type_name || '');
                    return `<div class="flex flex-col gap-0.5">
                                <span class="text-gray-900 font-semibold text-sm">${details}</span>
                                <span class="text-gray-600 text-sm">ISO: ${iso}</span>
                            </div>`;
                }
            },
            location: {
                title: 'Location',
                render: (data, row) => {
                    let flagHtml = row.countryflag ? `<img src="${row.countryflag}" class="w-7 h-7 rounded-full flex-shrink-0 shadow-sm" style="margin-right: 10px;" onerror="this.style.display='none'">` : '';
                    return `<div class="flex items-center gap-3">
                                <span class="text-xl locationicon">${row.locationicon}</span>
                                <div class="flex flex-col gap-0.5">
                                    <span class="text-gray-900 font-semibold text-sm">${row.locationname || ''}</span>
                                    <span class="text-gray-600 text-sm flex items-center gap-2">${row.portname}</span>
                                </div>
                            </div>`;
                }
            },
            booking: {
                title: 'Booking',
                render: (data, row) => {
                    if (!row.bookinguuid) {
                        let sinceText = row.lastbookingdate?.SubText || "";
                        let days = Math.abs(row.lastbookingdate.NumericValue);
                        let csslastdays = days > 90 ? "red" : (days > 30 ? "yellow" : "");
                        return `<div class="flex items-center no-booking-indicator ${csslastdays}">
                                    <div class="circleicon"><i class="ki-filled ki-notification-status"></i></div>
                                    <div class="flex flex-col no-booking-content">
                                        <span class="no-booking-head text-gray-900">No Booking Linked</span>
                                        <span class="no-booking-subtext text-gray-500">Idle for last ${sinceText}</span>
                                    </div>
                                </div>`;
                    }
                    return `<div class="flex flex-col">
                            <span class="text-gray-900 font-semibold text-sm">${row.bookingno || 'N/A'}</span>
                            <span class="text-gray-500 text-xs mt-0.5">${row.customername || 'N/A'}</span>
                        </div>`;
                },
                createdCell(cell, cellData, rowData) {
                    if (!rowData.bookinguuid) {
                        cell.setAttribute('colspan', '2');
                        cell.classList.add('no-booking-cell');
                    }
                }
            },
            route: {
                title: 'POL/POD',
                render: (data, row) => {
                    if (!row.bookinguuid) return "";
                    let polFlagHtml = row.pol_flag ? `<img src="${row.pol_flag}" class="w-6 h-6 rounded-full flex-shrink-0 shadow-sm mr-1">` : '';
                    let podFlagHtml = row.pod_flag ? `<img src="${row.pod_flag}" class="w-6 h-6 rounded-full flex-shrink-0 shadow-sm mr-1">` : '';

                    return `<div class="flex flex-col items-center justify-center gap-1">
                                <div class="flex items-center gap-2 whitespace-nowrap">
                                    <div class="flex items-center">${polFlagHtml}<span class="text-gray-700 font-semibold text-sm">${row.polname || 'N/A'}</span></div>
                                    <i class="ki-filled ki-right"></i>
                                    <div class="flex items-center">${podFlagHtml}<span class="text-gray-700 font-semibold text-sm">${row.podname || 'N/A'}</span></div>
                                </div>
                                <span class="text-gray-600 text-sm">Voyage: AE1 / 24N</span>
                            </div>`;
                },
                createdCell(cell, cellData, rowData) {
                    if (!rowData.bookinguuid) cell.style.display = 'none';
                }
            },
            action: {
                title: 'Action',
                render: (data, row) => {
                    let containerId = row.containerid?.EncryptedValue || row.containeruuid;
                    return `
                    <div class="menu justify-center" data-menu="true">
                         <div class="menu-item menu-item-dropdown" data-menu-item-offset="0, 10px" data-menu-item-placement="bottom-end" data-menu-item-placement-rtl="bottom-start" data-menu-item-toggle="dropdown" data-menu-item-trigger="click|lg:click">
                            <button class="menu-toggle btn btn-sm btn-icon btn-light btn-clear">
                                <i class="ki-filled ki-dots-vertical"></i>
                            </button>
                            <div class="menu-dropdown menu-default w-full max-w-[200px]" data-menu-dismiss="true">
                                <div class="menu-item">
                                    <a class="menu-link" href="javascript:void(0);" onclick="OpenContainerModal('${containerId}')">
                                        <span class="menu-icon"><i class="ki-filled ki-notepad-edit"></i></span>
                                        <span class="menu-title">Edit</span>
                                    </a>
                                </div>
                                <div class="menu-item">
                                    <a class="menu-link" href="javascript:void(0);" onclick="DeleteContainer('${containerId}')">
                                        <span class="menu-icon"><i class="ki-filled ki-trash text-danger"></i></span>
                                        <span class="menu-title text-danger">Delete</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>`;
                },
                createdCell(cell) { cell.classList.add('text-center'); }
            }
        }
    };
    dataTable = new KTDataTable(element, dataTableOptions);
    dataTable.on('draw', () => {
        if (dataTable._data.length === 0) {
            $('.carddatatable').hide();
            $('.emptydatatable').show();
        } else {
            $('.emptydatatable').hide();
            $('.carddatatable').show();
            setTimeout(() => { if (typeof KTMenu !== 'undefined') KTMenu.createInstances(); }, 50);
        }
    });

    dataTable.on('drew', () => {
        for (var i = 0; i < dataTable._data.length; i++) {
            if (dataTable._data[i].isdamaged) {
                $("#TableContainers").find("tbody tr:nth-child(" + (i + 1) + ")").addClass("bg-red");
            }
        }
    });
}
function OpenContainerModal(id) {
    blockui();
    $.ajax({
        url: '/Container/GetContainerModal?containerid=' + id,
        type: 'GET',
        cache: false,
        success: function (data) {
            unblockui();
            $("#modalsection").html(data).find(".select2").select2();
            OpenModal('ModalAddContainer');
        },
        error: function () {
            unblockui();
            ErrorMessage("Error loading Container");
        }
    });
}
function SaveContainer() {
    var validated = $("#formContainer").Validate();
    if (validated) {
        blockui();
        var formdata = $("#formContainer").serialize();
        $.ajax({
            url: '/Container/SaveContainer',
            data: formdata,
            type: 'POST',
            dataType: "json",
            success: function (data) {
                if (data.ResultId == "1") {
                    unblockui();
                    SuccessMessage("Container saved successfully");
                    CloseModal('ModalAddContainer');
                    if (dataTable) {
                        dataTable.reload();
                        location.reload();
                    }
                } else {
                    unblockui();
                    ErrorMessage(data.ResultMessage);
                }
            },
            error: function (data) {
                unblockui();
                ErrorMessage("Cannot save container");
            }
        });
    }
}
function FilterStatus(status) {
    var val = status === 0 ? "" : status;
    $("#ddlStatus").val(val).trigger('change');
    $("#frmContainerList").submit();
}
