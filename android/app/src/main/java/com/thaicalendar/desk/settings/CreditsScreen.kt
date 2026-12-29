package com.thaicalendar.desk.settings

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.thaicalendar.desk.R
import com.thaicalendar.desk.ui.theme.CalendarFonts
import com.thaicalendar.desk.ui.theme.LocalCalendarColors

const val CREDITS_TITLE = "เกี่ยวกับแอปและเครดิต"
const val CREDITS_TEXT = "พัฒนาต่อจาก Thai Calendar (ปฏิทินไทย) โดย suksmile"
const val CREDITS_SOURCE_URL = "https://github.com/somboonsrs/thai-calendar"

/** หน้าย่อย "เกี่ยวกับแอปและเครดิต" — แสดงที่อยู่เว็บเป็นข้อความเสมอ เผื่อเครื่องไม่มีเบราว์เซอร์ */
@Composable
fun CreditsSubScreen(modifier: Modifier = Modifier) {
    val colors = LocalCalendarColors.current
    val context = LocalContext.current
    val uriHandler = LocalUriHandler.current
    val versionName = remember(context) {
        context.packageManager.getPackageInfo(context.packageName, 0).versionName.orEmpty()
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .testTag(SettingsTags.CREDITS_ROOT),
    ) {
        Text(
            text = stringResource(R.string.app_name),
            fontFamily = CalendarFonts.Sarabun,
            fontWeight = FontWeight.Bold,
            fontSize = 26.sp,
            color = colors.printInk,
            modifier = Modifier.semantics { heading() },
        )
        Text(
            text = "รุ่น $versionName",
            fontFamily = CalendarFonts.Sarabun,
            fontSize = 18.sp,
            color = colors.printInk,
        )
        Text(
            text = CREDITS_TEXT,
            fontFamily = CalendarFonts.Sarabun,
            fontWeight = FontWeight.Bold,
            fontSize = 20.sp,
            color = colors.printInk,
            modifier = Modifier.padding(top = 20.dp),
        )
        Text(
            text = CREDITS_SOURCE_URL,
            fontFamily = CalendarFonts.Sarabun,
            fontSize = 18.sp,
            color = colors.navy,
            textDecoration = TextDecoration.Underline,
            modifier = Modifier
                .fillMaxWidth()
                .heightIn(min = 48.dp)
                .testTag(SettingsTags.CREDITS_SOURCE_LINK)
                .clickable(role = Role.Button, onClickLabel = "เปิดหน้าโปรเจกต์ต้นฉบับ") {
                    // ไม่มีเบราว์เซอร์ = ไม่ทำอะไร ผู้ใช้ยังอ่านที่อยู่เว็บได้
                    runCatching { uriHandler.openUri(CREDITS_SOURCE_URL) }
                }
                .padding(vertical = 10.dp),
        )
        Text(
            text = "ต้นฉบับใช้ใบอนุญาต Apache License 2.0 แอปนี้แก้ไขเพิ่มเติมจากต้นฉบับ " +
                "ไม่ใช่รุ่นทางการของผู้พัฒนาต้นฉบับ",
            fontFamily = CalendarFonts.Sarabun,
            fontSize = 18.sp,
            color = colors.printInk,
            modifier = Modifier.padding(top = 12.dp),
        )
    }
}
