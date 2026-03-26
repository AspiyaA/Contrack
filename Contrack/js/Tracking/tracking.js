function ShowHideDamage(current) {
    if ($(current).is(":checked")) {
        $(current).closest(".damage-container").addClass("checked");
    }
    else {
        $(current).closest(".damage-container").removeClass("checked");
    }
}

$("html").on("change", 'input[name="Side"]', function () {
    $(".damage_side_container").hide();
    $("#damage_side_container_" + $(this).val()).show();
});

//function ChangeContainer(current) {
//    $("#damage-grid").closest(".damage-box-container").toggleClass("small");
//}