const bulkConfig = {
    shipper_email: {
        input: "#txt_shipperemailtemp",
        hidden: "#hdn_shipper_Email",
        list: "#email_bulksummary",
        cls: "emailtext"
    },
    shipper_phone: {
        input: "#txt_shipperphonetemp",
        hidden: "#hdn_shipper_Phone",
        list: "#phone_bulksummary",
        cls: "phonetext"
    },
    consignee_email: {
        input: "#txt_Consigneeemailtemp",
        hidden: "#hdn_consignee_Email",
        list: "#email_bulksummary_consignee",
        cls: "emailtext"
    },
    consignee_phone: {
        input: "#txt_Consigneephonetemp",
        hidden: "#hdn_consignee_Phone",
        list: "#phone_bulksummary_consignee",
        cls: "phonetext"
    }
};


if ($(".customerselect2").length > 0) {
    var $ddlCustomer = $(".customerselect2");
    $ddlCustomer.customerSelect2({ multiline: true, minLength: 1 });
}

if ($("#ddlPOL").length > 0) {
    var $ddlPOL = $("#ddlPOL");
    var placeholder = $ddlPOL.data("placeholder-main");
    var subplaceholder = $ddlPOL.data("placeholder-sub");
    $("#ddlPOL").portSelect2({
        multiline: true,
        placeholder: placeholder,
        subtextplaceholder: subplaceholder,
        icon: flagpath + 'pol.png',
        /*  minLength: 0,*/
    });
}
if ($("#ddlPOD").length > 0) {
    var $ddlPOD = $("#ddlPOD");
    var placeholder = $ddlPOD.data("placeholder-main");
    var subplaceholder = $ddlPOD.data("placeholder-sub");
    $("#ddlPOD").portSelect2({
        multiline: true,
        placeholder: placeholder,
        subtextplaceholder: subplaceholder
    });
}

$(function () {
    $('#frmCustomerSelection').on('submit', function (e) {
        $('#btnCustomerSelection').prop('disabled', true);
        e.preventDefault();
        SaveCustomerStep();
    });

    $('#frmLocationSelection').on('submit', function (e) {
        $('#btnLocationSelection').prop('disabled', true);
        e.preventDefault();
        SaveLocationStep();
    });
});

function LoadCustomerInfo(current) {
    var id = $(current).attr("id");
    switch (id) {
        case "ddlCustomer":
            GetCustomerInfoWithStats($(current).val());
            break;
        case "ddlShipper":
            GetShipperConsigneeInfo($(current).val(), 1);
            break;
        case "ddlConsignee":
            GetShipperConsigneeInfo($(current).val(), 2);
            break;
        default:
            break;
    }
}

function GetShipperConsigneeInfo(clientdetailid, type) {
    blockui();
    $.ajax({
        url: '/Client/GetShipperConsigneeInfo?clientdetailid=' + clientdetailid + '&type=' + type,
        type: 'GET',
        //contentType: "application/json",
        success: function (data) {
            unblockui();
            if (data.ResultId == undefined) { // html
                switch (type) {
                    case 1:
                        $("#shipper_grid").html(data).find(".select2").select2();
                        LoadShipperDataByClientId(clientdetailid);
                        break;
                    case 2:
                        $("#consignee_grid").html(data).find(".select2").select2();
                        LoadConsigneeDataByClientId(clientdetailid);
                        break;
                    default:
                        break;
                }
            }
            else {
                ErrorMessage(data.ResultMessage)
            }
            //RoloadSummary();
        },
        error: function (data) {
            unblockui();
            ErrorMessage("Error in Getting customer info")
        }
    });
}
function RoloadSummary() {
    $.ajax({
        url: '/Booking/ReloadSummary',
        type: 'GET',
        //contentType: "application/json",
        success: function (data) {
            unblockui();
            $("#summarycard").html(data);
        },
        error: function (data) {
        }
    });
}
function GetCustomerInfoWithStats(clientdetailid) {
    blockui();
    $.ajax({
        url: '/Client/GetClientWithEnquiryStats?clientdetailid=' + clientdetailid,
        type: 'GET',
        //contentType: "application/json",
        success: function (data) {
            unblockui();
            $("#customer-card").html(data).find(".select2").select2();
            if ($("#customer-card").find(".datetimepicker-here").length > 0) {
                $("#customer-card").find(".datetimepicker-here").each(function () {
                    var datatarget = $(this).data("trigger");
                    var dataclear = $(this).data("clear");

                    var datepicker = $(this).flatpickr({
                        enableTime: true,
                        dateFormat: "Y-m-d H:i",
                        altInput: true,
                        altFormat: "M j, Y h:i K"
                    });
                    if (datatarget != undefined) {
                        document.getElementById(datatarget).addEventListener("click", function () {
                            datepicker.open(); // Manually open the Flatpickr
                        });
                    }
                    if (dataclear != undefined) {
                        document.getElementById(dataclear).addEventListener("click", function () {
                            datepicker.clear();
                        });
                    }
                });

            }
            RoloadSummary();
        },
        error: function (data) {
            unblockui();
            ErrorMessage("Error in Getting customer info")
        }
    });
}
function ChooseCustomerType(current) {
    blockui();
    $.ajax({
        url: '/Booking/SetCustomerType?customertype=' + $(current).val(),
        type: 'POST',
        type: 'POST',
        data: {
            customertype: $(current).val()
        },
        success: function (data) {
            unblockui();
            if (data.ResultId == 1)
                RoloadSummary();
        },
        error: function (data) {
            unblockui();
        }
    });
}


function AddBulkItemByType(type) {
    const cfg = bulkConfig[type];
    if (!cfg) return;

    let value = $(cfg.input).val().trim();
    if (value === "") return;

    let existing = $(cfg.hidden).val();
    existing = existing ? existing + ";" + value : value;
    $(cfg.hidden).val(existing);

    let parts = value.includes(",") ? value.split(",") : value.split(";");

    parts.forEach(v => {
        const html = `
            <li>
                <span class="${cfg.cls}">${v.trim()}</span>
                <a class="btn btn-sm btn-icon btn-clear" href="javascript:void(0);"
                   onclick="RemoveBulkItemByType(this, '${type}')">
                    <i class="ki-filled ki-cross"></i>
                </a>
            </li>`;

        $(cfg.list).append(html);
    });

    $(cfg.input).val("");
    $(cfg.list).show();
}

function RemoveBulkItemByType(current, type) {
    const cfg = bulkConfig[type];
    if (!cfg) return;

    let text = $(current).closest("li").find("." + cfg.cls).text().trim();
    let existing = $(cfg.hidden).val();

    existing = existing
        .split(";")
        .filter(x => x.trim() !== text)
        .join(";");

    $(cfg.hidden).val(existing);
    $(current).closest("li").remove();

    if (existing === "") {
        $(cfg.list).hide();
    } else {
        $(cfg.list).show();
    }
}
function SaveCustomerStep() {
    if ($("#ddlCustomer").val() == "") {
        $('#btnCustomerSelection').prop('disabled', false);
        ErrorMessage("Please choose customer");
        return;
    }
    var validated = $("#frmCustomerSelection").Validate();
    if (!validated) {
        $('#btnCustomerSelection').prop('disabled', false);
        ErrorMessage("Some of required items needs to be filled");
        return;
    }
    blockui();
    var formdata = $("#frmCustomerSelection").serialize();
    $.ajax({
        url: "/Booking/CustomerSelection",
        data: formdata,
        type: "POST",
        dataType: "json",
        success: function (data) {
            unblockui();
            if (data.ResultId == "1") {
                SuccessMessage("Saved Successfully!");
                setTimeout(
                    function () {
                        window.location.href = data.ResultMessage;
                    }, 500);
            }
            else {
                ErrorMessage(data.ResultMessage);
            }
            $('#btnCustomerSelection').prop('disabled', false);
        },
        error: function () {
            unblockui();
            ErrorMessage("Something went wrong.");
            $('#btnCustomerSelection').prop('disabled', false);
        }
    });
}

function GoBackToCustomer() {
    var bookingUUID = $("#hdnBookingUUID").val();
    if (bookingUUID === null || bookingUUID === "") {
        ErrorMessage("Booking reference missing.");
        return;
    }
    window.location.href = "/Booking/CustomerSelection?refid=" + bookingUUID;
}

var isChangeVoyage = false;
$(document).on("change", "#ddlPOL, #ddlPOD", function () {
    isChangeVoyage = false;
    //$("#hdnVoyageUUID").val("");
    LoadVoyageOptions(false);
});

$(document).on("change", ".voyage-radio", function () {
    $("#hdnVoyageUUID").val($(this).val());
});

$(document).on("click", "#btnChangeVoyage", function () {
    isChangeVoyage = true;
    //$("#hdnVoyageUUID").val("");
    LoadVoyageOptions(false);
});

function LoadVoyageOptions(isEditLoad) {
    var originPortId = $("#ddlPOL").val();
    var destinationPortId = $("#ddlPOD").val();
    var selectedVoyageUuid = $("#hdnVoyageUUID").val();
    if (!originPortId || !destinationPortId) {
        $("#voyageContainer").html(
            '<div class="text-muted p-4">Please select both ports</div>'
        );
        return;
    }
    $.ajax({
        url: "/Booking/GetDirectVoyageSearch",
        type: "POST",
        data: {
            originPortId: originPortId,
            destinationPortId: destinationPortId,
            selectedVoyageUuid: selectedVoyageUuid,
            isChange: isChangeVoyage
        },
        beforeSend: function () {
            $("#voyageContainer").html(
                '<div class="p-4">Loading voyage options...</div>'
            );
        },
        //success: function (html) {
        //    $("#voyageContainer").html(html);
        //    isChangeVoyage = false;
        //    if (isEditLoad && selectedVoyageUuid) {
        //        $("#hdnVoyageUUID").val(selectedVoyageUuid);
        //    }
        //},
        success: function (html) {
            $("#voyageContainer").html(html);
            isChangeVoyage = false;
            if ($("#voyageContainer").find(".voyage-radio").length === 0) {
                $("#hdnVoyageUUID").val("");
            }
            else if (isEditLoad && selectedVoyageUuid) {
                $("#hdnVoyageUUID").val(selectedVoyageUuid);
            }
        },
        error: function () {
            ErrorMessage("Failed to load voyage options");
        }
    });
}
$(document).ready(function () {
    var originPortId = $("#ddlPOL").val();
    var destinationPortId = $("#ddlPOD").val();

    if (originPortId && destinationPortId) {
        isChangeVoyage = false;
        LoadVoyageOptions(true);
    }
});
//$(document).on("click", "#btnLocationSelection", function (e) {
//    if (!$("#hdnVoyageUUID").val()) {
//        e.preventDefault();
//        ErrorMessage("Please select a voyage before proceeding");
//    }
//});

function SaveLocationStep() {
    /* To add Emails and phone to hidden if no add button is pressed */
    AddBulkItemByType('shipper_email');
    AddBulkItemByType('shipper_phone');
    AddBulkItemByType('consignee_email');
    AddBulkItemByType('consignee_phone');
    /* To add Emails and phone to hidden if no add button is pressed */

    var validated = $("#frmLocationSelection").Validate();
    if (!validated) {
        $('#btnLocationSelection').prop('disabled', false);
        ErrorMessage("Some of required items needs to be filled");
        return;
    }
    blockui();
    var formdata = $("#frmLocationSelection").serialize();
    $.ajax({
        url: "/Booking/LocationSelection",
        type: "POST",
        data: formdata,
        dataType: "json",
        success: function (data) {
            unblockui();
            if (data.ResultId == "1") {
                SuccessMessage("Saved Successfully!");
                setTimeout(
                    function () {
                        window.location.href = data.ResultMessage;
                    }, 500);
            } else {
                ErrorMessage(data.ResultMessage);
            }
            $('#btnLocationSelection').prop('disabled', false);
        },
        error: function (xhr, status, error) {
            unblockui();
            ErrorMessage("Something went wrong while saving location.");
            $('#btnLocationSelection').prop('disabled', false);
        }
    });
}

function LoadShipperDataByClientId(clientId) {
    if (!clientId) return;

    $.ajax({
        url: '/Booking/LoadShipperPIC',
        type: 'GET',
        data: { clientdetailid: clientId },
        success: function (html) {

            $("#shipper_pic_container").html(html);
            var hasOptions = $("#ddlShipperPIC option").length > 1;

            if (hasOptions) {
                $("#shipper_pic_textbox").hide();
                $("#shipper_pic_container").show().find(".select2").select2();
            } else {
                $("#shipper_pic_container").hide();
                $("#shipper_pic_textbox").show();
            }
        }
    });
}

function LoadConsigneeDataByClientId(clientId) {
    if (!clientId) return;
    $.ajax({
        url: '/Booking/LoadConsigneePIC',
        type: 'GET',
        data: { clientdetailid: clientId },
        success: function (html) {
            $("#consignee_pic_container").html(html);
            var hasOptions = $("#ddlConsigneePIC option").length > 1;
            if (hasOptions) {
                $("#consignee_pic_textbox").hide();
                $("#consignee_pic_container").show().find(".select2").select2();
            }
            else {
                $("#consignee_pic_container").hide();
                $("#consignee_pic_textbox").show();
            }
        }
    });
}

$(document).on("change", "#ddlcontainertype, #ddlcontainersize", function () {
    LoadContainerModelByTypeAndSize();
});

function LoadContainerModelByTypeAndSize() {
    var typeId = $("#ddlcontainertype").val();
    var sizeId = $("#ddlcontainersize").val();

    if (!typeId || !sizeId) {
        return;
    }

    $.ajax({
        url: "/Booking/LoadContainerModel",
        type: "GET",
        data: {
            typeid: typeId,
            sizeid: sizeId
        },
        success: function (html) {
            $("#containermodel_container").html(html);
            $("#containermodel_container").show().find(".select2").select2();
        },
        error: function () {
            ErrorMessage("Failed to load container models");
        }
    });
}

function SaveBookingContainer() {
    var validated = $("#formAddBookingContainer").Validate();
    if (!validated) {
        ErrorMessage("Please fill required fields");
        return;
    }

    var qty = parseInt($("#txt_Qty").val(), 10);
    if (isNaN(qty) || qty <= 0) {
        ErrorMessage("Quantity must be greater than 0");
        $("#txt_Qty").focus();
        return;
    }

    blockui();
    $.ajax({
        url: '/Booking/SaveBookingContainer',
        type: 'POST',
        data: $("#formAddBookingContainer").serialize(),
        dataType: 'json',
        success: function (data) {
            unblockui();
            if (data.ResultId == "1") {
                SuccessMessage("Container saved successfully!");
                setTimeout(() => {
                    if (data.ResultMessage) {
                        window.location.href = data.ResultMessage;
                    } else {
                        location.reload();
                    }
                }, 300);

            } else {
                ErrorMessage(data.ResultMessage);
            }
        },
        error: function () {
            unblockui();
            ErrorMessage("Something went wrong");
        }
    });
}

function DeleteBookingContainer(id) {
    ShowErrorConfirmation({
        title: 'Delete Container?',
        message: 'Are you sure you want to delete this container?',
        confirmtext: 'Yes, Delete',
        canceltext: 'Cancel',
        onConfirm: () => {
            blockui();
            $.ajax({
                url: '/Booking/DeleteBookingContainer',
                type: 'POST',
                data: { bookingdetailuuid: id },
                dataType: 'json',
                success: function (data) {
                    unblockui();
                    if (data.ResultId == "1") {
                        SuccessMessage("Container deleted successfully!");
                        setTimeout(() => {
                            window.location.href = data.ResultMessage;
                        }, 300);
                    } else {
                        ErrorMessage(data.ResultMessage);
                    }
                }
            });
        }
    });
}

$(document).on("change", ".additional-service-check", function () {
    var row = $(this).closest(".additional-service-row");
    var qtyInput = row.find(".additional-service-qty");

    if (this.checked) {
        qtyInput.prop("disabled", false).focus();

        if (!qtyInput.val() || parseInt(qtyInput.val(), 10) <= 0) {
            qtyInput.val(1);
        }
        //row.addClass("active");
    } else {
        qtyInput.prop("disabled", true);//.val("");
        //row.removeClass("active");
    }
});

function SaveBookingAdditionalServices() {
    var isValid = true;
    $(".additional-service-row").each(function () {
        var checkbox = $(this).find(".additional-service-check");
        var qtyInput = $(this).find(".additional-service-qty");
        var serviceIdInput = $(this).find(".additional-service-id");
        if (checkbox.is(":checked")) {
            var qty = parseInt(qtyInput.val(), 10);
            if (isNaN(qty) || qty <= 0) {
                ErrorMessage("Quantity must be greater than 0");
                qtyInput.focus();
                isValid = false;
                return false;
            }
        } else {
            qtyInput.removeAttr("name");
            serviceIdInput.removeAttr("name");
        }
    });
    if (!isValid) {
        return;
    }
    var formData = $("#frmContainerSelection").serialize();
    blockui();
    $.ajax({
        url: '/Booking/SaveBookingAdditionalServices',
        type: 'POST',
        data: formData,
        dataType: 'json',
        success: function (data) {
            unblockui();
            if (data.ResultId == 1) {
                SuccessMessage("Additional services saved successfully!");
                setTimeout(function () {
                    window.location.href = data.ResultMessage;
                }, 300);
            } else {
                ErrorMessage(data.ResultMessage);
            }
        },
        error: function () {
            unblockui();
            ErrorMessage("Something went wrong");
        }
    });
}

function OpenQuotationLineItemModal(detailuuid) {
    blockui();
    $.ajax({
        url: '/Booking/QuotationLineItem',
        type: 'GET',
        data: { quotationdetailuuid: detailuuid },
        success: function (data) {
            unblockui();
            $("#quotationLineItemContainer").html(data);
            const modalEl = document.querySelector('#ModalQuotationLineItem');
            if (modalEl) {
                let modal = KTModal.getInstance(modalEl);
                if (!modal) {
                    modal = new KTModal(modalEl);
                }
                modal.show();
            }
        },
        error: function () {
            unblockui();
            ErrorMessage("Unable to load line item");
        }
    });
}

function SaveQuotationLineItem(saveflag) {
    var validated = $("#formQuotationLineItem").Validate();
    if (!validated) {
        ErrorMessage("Please fill required fields");
        return;
    }
    blockui();
    var form = document.getElementById('formQuotationLineItem');
    var formdata = new FormData(form);
    $.ajax({
        url: '/Booking/SaveQuotationLineItem',
        type: 'POST',
        data: formdata,
        processData: false,
        contentType: false,

        success: function (html) {
            unblockui();
            $("#quotationLineItemsTable").html(html);
            if (saveflag === "1") {
                $("#formQuotationLineItem").ResetForm();
                $("#hdn_quotationdetailuuid").val("");
                $("#txt_description").focus();
            }
            else {
                const modalEl = document.querySelector('#ModalQuotationLineItem');
                const modal = KTModal.getInstance(modalEl);
                modal.hide();
            }
        },
        error: function () {
            unblockui();
            ErrorMessage("Cannot save quotation line item");
        }
    });
}

let ckClassicEditors = {};

ClassicEditor
    .create(document.querySelector('#editor1'))
    .then(editor => { ckClassicEditors['editor1'] = editor; })
    .catch(error => { });

$('#frmCreateQuotation').on('submit', function (e) {
    e.preventDefault();
    var validated = $("#frmCreateQuotation").Validate();
    if (!validated) return;
    blockui();
    var form = document.getElementById("frmCreateQuotation");
    var formdata = new FormData(form);
    $.ajax({
        url: '/Booking/CreateQuotation',
        type: 'POST',
        data: formdata,
        processData: false,
        contentType: false,
        success: function (data) {
            unblockui();
            if (data.ResultId == 1) {
                SuccessMessage("Quotation saved successfully!");
                setTimeout(function () {
                    window.location.href = data.ResultMessage;
                }, 300);
            } else {
                ErrorMessage(data.ResultMessage);
            }
        },
        error: function () {
            unblockui();
            ErrorMessage("Something went wrong");
        }
    });
});


function DeleteQuotationLineItem(detailuid) {
    ShowErrorConfirmation({
        title: 'Delete Quotation Line Item?',
        message: 'Are you sure you want to delete this quotation line item?',
        confirmtext: 'Yes, Delete',
        canceltext: 'Cancel',
        onConfirm: () => {
            blockui();
            $.ajax({
                url: '/Booking/DeleteQuotationLineItem',
                type: 'POST',
                data: { quotationdetailuuid: detailuid },
                success: function (data) {
                    unblockui();
                    $("#quotationLineItemsTable").html(data);
                },
                error: function () {
                    unblockui();
                    ErrorMessage("Error deleting quotation detail");
                }
            });
        }
    });
}

function DeleteQuotation(quotationuuid) {
    ShowErrorConfirmation({
        title: 'Delete Quotation?',
        message: 'Are you sure you want to delete this quotation?',
        confirmtext: 'Yes, Delete',
        canceltext: 'Cancel',
        onConfirm: () => {
            blockui();
            $.ajax({
                url: '/Booking/DeleteQuotationByUUID',
                type: 'POST',
                data: { quotationuuid: quotationuuid },
                success: function (data) {
                    unblockui();
                    if (data.ResultId == 1) {
                        SuccessMessage("Quotation Deleted successfully!");
                        setTimeout(function () {
                            window.location.href = data.ResultMessage;
                        }, 300);
                    } else {
                        ErrorMessage(data.ResultMessage);
                    }
                },
                error: function () {
                    unblockui();
                    ErrorMessage("Error deleting quotation");
                }
            });
        }
    });
}