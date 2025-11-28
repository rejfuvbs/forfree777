<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="投票主题" prop="topicId">
        <el-select
          v-model="queryParams.topicId"
          placeholder="请选择投票主题"
          clearable
          size="small"
          style="width: 200px"
          @change="handleQuery"
        >
          <el-option
            v-for="topic in topicList"
            :key="topic.id"
            :label="topic.title"
            :value="topic.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="选项内容" prop="optionText">
        <el-input
          v-model="queryParams.optionText"
          placeholder="请输入选项内容"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['voteoptions:options:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['voteoptions:options:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['voteoptions:options:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['voteoptions:options:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="optionsList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="ID" align="center" prop="id" />
      <el-table-column label="投票主题" align="center" prop="topicTitle" />
      <el-table-column label="选项内容" align="center" prop="optionText" />
      <el-table-column label="选项图片" align="center" prop="optionImage">
        <template slot-scope="scope">
          <el-image
            v-if="scope.row.optionImage"
            style="width: 50px; height: 50px"
            :src="getImageUrl(scope.row.optionImage)"
            :preview-src-list="[getImageUrl(scope.row.optionImage)]"
            fit="cover"
          ></el-image>
          <span v-else>无图片</span>
        </template>
      </el-table-column>
      <el-table-column label="排序" align="center" prop="sortOrder" />
      <el-table-column label="得票数" align="center" prop="voteCount" />
      <el-table-column label="图表颜色" align="center" prop="color">
        <template slot-scope="scope">
          <div class="color-display">
            <div class="color-block" :style="{backgroundColor: scope.row.color}"></div>
            <span class="color-text">{{ scope.row.color }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="createdAt" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createdAt, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="更新时间" align="center" prop="updatedAt" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.updatedAt, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['voteoptions:options:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['voteoptions:options:remove']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改投票选项对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="投票主题" prop="topicId">
          <el-select v-model="form.topicId" placeholder="请选择投票主题" style="width: 100%">
            <el-option
              v-for="topic in topicList"
              :key="topic.id"
              :label="topic.title"
              :value="topic.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="选项内容" prop="optionText">
          <el-input v-model="form.optionText" placeholder="请输入选项内容" />
        </el-form-item>
        <el-form-item label="选项图片">
          <el-upload
            class="avatar-uploader"
            action="/api/common/upload"
            :show-file-list="false"
            :on-success="handleUploadSuccess"
            :before-upload="beforeUpload"
            :headers="uploadHeaders"
          >
            <img v-if="form.optionImage" :src="getImageUrl(form.optionImage)" class="avatar">
            <i v-else class="el-icon-plus avatar-uploader-icon"></i>
          </el-upload>
          <div v-if="form.optionImage" class="image-tips">
            <el-button size="mini" type="text" @click="clearImage">清除图片</el-button>
          </div>
        </el-form-item>
        <el-form-item label="排序" prop="sortOrder">
          <el-input v-model="form.sortOrder" placeholder="请输入排序" type="number" />
        </el-form-item>
        <el-form-item label="得票数" prop="voteCount">
          <el-input v-model="form.voteCount" placeholder="请输入得票数" type="number" />
        </el-form-item>
        <el-form-item label="图表颜色" prop="color">
          <div class="color-picker-container">
            <el-input v-model="form.color" placeholder="请输入颜色值，如：#f39c12">
              <template slot="append">
                <el-color-picker v-model="form.color" size="mini"></el-color-picker>
              </template>
            </el-input>
            <div v-if="form.color" class="color-preview" :style="{backgroundColor: form.color}"></div>
          </div>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listOptions, getOptions, delOptions, addOptions, updateOptions, exportOptions } from "@/api/voteoptions/options";
import { listTopics } from "@/api/votetopics/topics";
import { getToken } from "@/utils/auth";

export default {
  name: "Options",
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 投票选项表格数据
      optionsList: [],
      // 投票主题列表
      topicList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 上传请求头
      uploadHeaders: {
        Authorization: 'Bearer ' + getToken()
      },
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        topicId: null,
        optionText: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        topicId: [
          { required: true, message: "投票主题不能为空", trigger: "change" }
        ],
        optionText: [
          { required: true, message: "选项内容不能为空", trigger: "blur" }
        ],
        color: [
          { pattern: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, message: "颜色格式不正确，请输入正确的十六进制颜色值", trigger: "blur" }
        ]
      }
    };
  },
  created() {
    this.loadTopicList();
    this.getList();
  },
  methods: {
    /** 加载投票主题列表 */
    loadTopicList() {
      listTopics({ pageSize: 1000 }).then(response => {
        this.topicList = response.rows || [];
      }).catch(error => {
        console.error('加载主题列表失败:', error);
        this.$message.error('加载投票主题列表失败');
      });
    },

    /** 获取图片完整URL */
    getImageUrl(imagePath) {
      if (!imagePath) return '';
      // 如果已经是完整URL，直接返回
      if (imagePath.startsWith('http')) {
        return imagePath;
      }
      // 否则添加基础路径
      return process.env.VUE_APP_BASE_API + imagePath;
    },

    /** 查询投票选项列表 */
    getList() {
      this.loading = true;
      listOptions(this.queryParams).then(response => {
        // 处理数据，将主题ID转换为主题名称
        this.optionsList = this.processOptionsData(response.rows);
        this.total = response.total;
        this.loading = false;
      }).catch(error => {
        console.error('获取选项列表失败:', error);
        this.loading = false;
        this.$message.error('获取投票选项列表失败');
      });
    },

    /** 处理选项数据，将主题ID转换为主题名称 */
    processOptionsData(options) {
      return options.map(option => {
        const topic = this.topicList.find(t => t.id == option.topicId);
        return {
          ...option,
          topicTitle: topic ? topic.title : `主题${option.topicId}`
        };
      });
    },

    /** 图片上传前的验证 */
    beforeUpload(file) {
      const isJPG = file.type === 'image/jpeg';
      const isPNG = file.type === 'image/png';
      const isLt2M = file.size / 1024 / 1024 < 2;

      if (!isJPG && !isPNG) {
        this.$message.error('上传图片只能是 JPG/PNG 格式!');
        return false;
      }
      if (!isLt2M) {
        this.$message.error('上传图片大小不能超过 2MB!');
        return false;
      }
      return true;
    },

    /** 图片上传成功 */
    handleUploadSuccess(response, file) {
      if (response.code === 200) {
        this.form.optionImage = response.fileName || response.url;
        this.$message.success('上传成功');
      } else {
        this.$message.error(response.msg || '上传失败');
      }
    },

    /** 清除图片 */
    clearImage() {
      this.form.optionImage = null;
    },

    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },

    // 表单重置
    reset() {
      this.form = {
        id: null,
        topicId: null,
        optionText: null,
        optionImage: null,
        sortOrder: 0,
        voteCount: 0,
        color: '#409EFF',
      };
      this.resetForm("form");
    },

    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },

    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        topicId: null,
        optionText: null,
      };
      this.handleQuery();
    },

    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },

    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加投票选项";
    },

    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getOptions(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改投票选项";
      });
    },

    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          // 确保数值字段是数字类型
          const formData = {
            ...this.form,
            sortOrder: Number(this.form.sortOrder) || 0,
            voteCount: Number(this.form.voteCount) || 0
          };

          if (this.form.id != null) {
            updateOptions(formData).then(response => {
              this.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            }).catch(error => {
              this.$message.error('修改失败');
            });
          } else {
            addOptions(formData).then(response => {
              this.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            }).catch(error => {
              this.$message.error('新增失败');
            });
          }
        }
      });
    },

    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$confirm('是否确认删除投票选项编号为"' + ids + '"的数据项?', "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(function() {
          return delOptions(ids);
        }).then(() => {
          this.getList();
          this.msgSuccess("删除成功");
        }).catch(error => {
          this.$message.error('删除失败');
        })
    },

    /** 导出按钮操作 */
    handleExport() {
      const queryParams = this.queryParams;
      this.$confirm('是否确认导出所有投票选项数据项?', "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(function() {
          return exportOptions(queryParams);
        }).then(response => {
          this.download(response.msg);
        }).catch(error => {
          this.$message.error('导出失败');
        })
    }
  }
};
</script>

<style scoped>
.color-display {
  display: flex;
  align-items: center;
  justify-content: center;
}

.color-block {
  width: 20px;
  height: 20px;
  border-radius: 3px;
  margin-right: 8px;
  border: 1px solid #dcdfe6;
}

.color-text {
  font-size: 12px;
}

.color-picker-container {
  display: flex;
  align-items: center;
}

.color-preview {
  width: 30px;
  height: 30px;
  border-radius: 4px;
  margin-left: 10px;
  border: 1px solid #dcdfe6;
}

.avatar-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 100px;
  height: 100px;
}

.avatar-uploader:hover {
  border-color: #409EFF;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  line-height: 100px;
  text-align: center;
}

.avatar {
  width: 100px;
  height: 100px;
  display: block;
}

.image-tips {
  margin-top: 10px;
  text-align: center;
}
</style>