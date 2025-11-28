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
      <el-form-item label="投票选项" prop="optionId">
        <el-select
          v-model="queryParams.optionId"
          placeholder="请选择投票选项"
          clearable
          size="small"
          style="width: 200px"
          @change="handleQuery"
        >
          <el-option
            v-for="option in optionList"
            :key="option.id"
            :label="option.content"
            :value="option.id"
          />
        </el-select>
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
          v-hasPermi="['voterecords:records:add']"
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
          v-hasPermi="['voterecords:records:edit']"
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
          v-hasPermi="['voterecords:records:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['voterecords:records:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="recordsList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="记录ID" align="center" prop="id" width="80" />
      <el-table-column label="投票主题" align="center" prop="topicTitle" min-width="150" />
      <el-table-column label="投票选项" align="center" prop="optionContent" min-width="150" />
      <el-table-column label="投票用户" align="center" prop="userName" width="120" />
      <el-table-column label="IP地址" align="center" prop="ipAddress" width="130" />
      <el-table-column label="用户代理" align="center" prop="userAgent" min-width="200" show-overflow-tooltip />
      <el-table-column label="投票时间" align="center" prop="votedAt" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.votedAt, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="150">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['voterecords:records:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['voterecords:records:remove']"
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
        <el-form-item label="投票选项" prop="optionId">
          <el-select v-model="form.optionId" placeholder="请选择投票选项" style="width: 100%">
            <el-option
              v-for="option in optionList"
              :key="option.id"
              :label="option.content"
              :value="option.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="投票用户" prop="userId">
          <el-input v-model="form.userId" placeholder="请输入投票用户标识" />
        </el-form-item>
        <el-form-item label="IP地址" prop="ipAddress">
          <el-input v-model="form.ipAddress" placeholder="请输入IP地址" />
        </el-form-item>
        <el-form-item label="用户代理" prop="userAgent">
          <el-input v-model="form.userAgent" type="textarea" placeholder="请输入用户代理信息" :rows="3" />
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
import { listRecords, getRecords, delRecords, addRecords, updateRecords, exportRecords } from "@/api/voterecords/records";
import { listTopics } from "@/api/votetopics/topics";
import { listOptions } from "@/api/voteoptions/options";

export default {
  name: "Records",
  data() {
    return {
      loading: true,
      ids: [],
      single: true,
      multiple: true,
      showSearch: true,
      total: 0,
      recordsList: [],
      topicList: [],
      optionList: [],
      title: "",
      open: false,
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        topicId: null,
        optionId: null,
      },
      form: {},
      rules: {
        topicId: [
          { required: true, message: "投票主题不能为空", trigger: "change" }
        ],
        optionId: [
          { required: true, message: "投票选项不能为空", trigger: "change" }
        ],
        userId: [
          { required: true, message: "投票用户不能为空", trigger: "blur" }
        ]
      }
    };
  },
  created() {
    this.loadTopicList();
    this.loadOptionList();
    this.getList();
  },
  methods: {
    loadTopicList() {
      listTopics({ pageSize: 1000 }).then(response => {
        this.topicList = response.rows || [];
      });
    },

    loadOptionList() {
      listOptions({ pageSize: 1000 }).then(response => {
        this.optionList = response.rows || [];
      });
    },

    getList() {
      this.loading = true;
      listRecords(this.queryParams).then(response => {
        this.recordsList = this.processRecordsData(response.rows);
        this.total = response.total;
        this.loading = false;
      });
    },

    processRecordsData(records) {
      return records.map(record => {
        const topicId = record.topicId || record.topic_id;
        const optionId = record.optionId || record.option_id;
        
        const topic = this.topicList.find(t => t.id == topicId);
        const option = this.optionList.find(o => o.id == optionId);
        
        return {
          ...record,
          topicTitle: topic ? topic.title : `主题${topicId}`,
          optionContent: option ? option.content : `选项${optionId}`,
          userName: record.userId ? `用户${record.userId}` : '匿名用户'
        };
      });
    },

    cancel() {
      this.open = false;
      this.reset();
    },

    reset() {
      this.form = {
        id: null,
        topicId: null,
        optionId: null,
        userId: null,
        ipAddress: null,
        userAgent: null,
      };
      this.resetForm("form");
    },

    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },

    resetQuery() {
      this.resetForm("queryForm");
      this.queryParams = {
        pageNum: 1,
        pageSize: 10,
        topicId: null,
        optionId: null,
      };
      this.handleQuery();
    },

    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },

    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加投票记录";
    },

    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids;
      getRecords(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改投票记录";
      });
    },

    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateRecords(this.form).then(response => {
              this.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addRecords(this.form).then(response => {
              this.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },

    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$confirm('是否确认删除投票记录编号为"' + ids + '"的数据项?', "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(function() {
          return delRecords(ids);
        }).then(() => {
          this.getList();
          this.msgSuccess("删除成功");
        })
    },

    handleExport() {
      this.$confirm('是否确认导出所有投票记录数据项?', "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          return exportRecords(this.queryParams);
        }).then(response => {
          this.download(response.msg);
        })
    }
  }
};
</script>