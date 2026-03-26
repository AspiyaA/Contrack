function AddEditBookingContainer(bookingdetailuuid) {
    blockui();
    $.ajax({
        url: '/Booking/GetContainerModal?bookingdetailuuid=' + bookingdetailuuid,
        type: 'GET',
        //contentType: "application/json",
        success: function (data) {
            unblockui();
            //$("#modalsection").html(data).find(".select2").select2();
            //$("#modalsection").find("#ddlcontainermodel").containermodelSelect2({ minLength: 1 });
            //$("#modalsection").find("#ddlcontainertype").containermodelSelect2({ minLength: 1 });
            //$("#modalsection").find("#ddlcontainersize").containermodelSelect2({ multiline: true, minLength: 1 });
            //$("#modalsection").find("#ddlPackageType").containermodelSelect2({ minLength: 1 });
            $("#modalsection").html(data).find(".select2").select2();
            if ($("#modalsection").find(".datepicker-here").length > 0) {
                $("#modalsection").find(".datepicker-here").each(function () {
                    var datatarget = $(this).data("trigger");
                    var dataclear = $(this).data("clear");
                    var existingValue = $(this).val();

                    var datepicker = $(this).flatpickr({
                        enableTime: true,
                        dateFormat: "Y-m-d H:i",
                        altInput: true,
                        altFormat: "M j, Y h:i K",
                        defaultDate: existingValue ? new Date(existingValue) : null,
                        allowInput: false
                    });
                    if (datatarget != undefined) {
                        document.getElementById(datatarget).addEventListener("click", function () {
                            datepicker.open(); // Manually open the Flatpickr
                        });
                    }

                    //if (dataclear != undefined) {
                    //    document.getElementById(dataclear).addEventListener("click", function () {
                    //        datepicker.clear();
                    //    });
                    //}
                });
            }
            OpenModal("ModalAddBookingContainer")
        },
        error: function (data) {
            unblockui();
            ErrorMessage("Error in Getting Container")
        }
    });
}
